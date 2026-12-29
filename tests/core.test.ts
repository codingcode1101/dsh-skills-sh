import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resolveConfinementTarget, validateSkillId } from '../src/core/path-safety.js'
import { SkillManager } from '../src/core/skill-manager.js'
import { SkillsShClient } from '../src/core/skills-sh-client.js'
import { SkillsShError } from '../src/core/types.js'

function makeSkillPageHtml(title: string, description: string, bodyHeading: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <title>${title} — vercel-labs/skills</title>
  <meta name="description" content="${description}" />
</head>
<body>
  <div class="prose-code:px-1 prose-code:py-0.5">
    <h1>${bodyHeading}</h1>
    <p>${description}</p>
    <h2>Usage</h2>
    <ul><li>Run it safely</li></ul>
  </div>
  </div></div></div><div class="lg:col-span-4">sidebar</div>
</body>
</html>`
}

describe('core Skills.sh client and SkillManager', () => {
  let tempDir: string
  let skillRoot: string

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'dsh-skills-sh-test-'))
    skillRoot = path.join(tempDir, 'dsh-home', 'skills')
  })

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true })
  })

  it('searches skills.sh and marks already installed skills', async () => {
    let remoteBody = 'Find Skills v1'
    const mockFetch: typeof globalThis.fetch = async (input) => {
      const url = String(input)
      if (url.includes('/api/search?q=find')) {
        return new Response(
          JSON.stringify({
            query: 'find',
            skills: [
              {
                id: 'vercel-labs/skills/find-skills',
                source: 'vercel-labs/skills',
                skillId: 'find-skills',
                name: 'find-skills',
                installs: 12345,
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        )
      }
      if (url.endsWith('/vercel-labs/skills/find-skills')) {
        return new Response(
          makeSkillPageHtml('find-skills', 'Discover agent skills', remoteBody),
          { status: 200, headers: { 'content-type': 'text/html' } },
        )
      }
      return new Response('Not Found', { status: 404 })
    }

    const client = new SkillsShClient({ fetchImpl: mockFetch })
    const manager = new SkillManager({ skillRoot, client })

    const beforeInstall = await manager.searchSkills('find')
    expect(beforeInstall).toHaveLength(1)
    expect(beforeInstall[0]).toMatchObject({
      id: 'vercel-labs/skills/find-skills',
      source: 'vercel-labs/skills',
      skillId: 'find-skills',
      installs: 12345,
      pageUrl: 'https://www.skills.sh/vercel-labs/skills/find-skills',
      installed: false,
    })

    const record = await manager.installSkill({
      id: 'vercel-labs/skills/find-skills',
      installs: 12345,
    })
    expect(record.skillId).toBe('find-skills')

    const skillMd = await readFile(path.join(skillRoot, 'find-skills', 'SKILL.md'), 'utf8')
    expect(skillMd).toContain('name: find-skills')
    expect(skillMd).toContain('# Find Skills v1')

    const afterInstall = await manager.searchSkills('find')
    expect(afterInstall[0]?.installed).toBe(true)

    const listed = await manager.listInstalled()
    expect(listed.map(s => s.skillId)).toEqual(['find-skills'])

    // Reject duplicate install without overwrite
    await expect(
      manager.installSkill({ id: 'vercel-labs/skills/find-skills' }),
    ).rejects.toMatchObject({ code: 'ALREADY_INSTALLED' })

    // Allow overwrite install
    remoteBody = 'Find Skills v2'
    const overwritten = await manager.installSkill({
      id: 'vercel-labs/skills/find-skills',
      overwrite: true,
    })
    expect(overwritten.contentHash).not.toBe(record.contentHash)
  })

  it('checks updates, updates installed skills, and handles upstream 404 / network errors', async () => {
    let remoteVersion = 'v1'
    let failMode: 'none' | '404' | 'network' = 'none'

    const mockFetch: typeof globalThis.fetch = async (input) => {
      if (failMode === 'network') {
        throw new TypeError('fetch failed')
      }
      if (failMode === '404') {
        return new Response('Not Found', { status: 404 })
      }
      const url = String(input)
      if (url.endsWith('/org/repo/demo-skill')) {
        return new Response(
          makeSkillPageHtml('demo-skill', `Demo ${remoteVersion}`, `Demo ${remoteVersion}`),
          { status: 200 },
        )
      }
      return new Response('Not Found', { status: 404 })
    }

    const manager = new SkillManager({
      skillRoot,
      client: new SkillsShClient({ fetchImpl: mockFetch }),
    })

    await manager.installSkill({ id: 'org/repo/demo-skill', installs: 99 })

    const upToDate = await manager.checkUpdates()
    expect(upToDate[0]?.status).toBe('up-to-date')

    remoteVersion = 'v2'
    const updateAvail = await manager.checkUpdates()
    expect(updateAvail[0]?.status).toBe('update-available')

    const updated = await manager.updateSkill('demo-skill')
    expect(updated.description).toBe('Demo v2')
    const mdAfterUpdate = await readFile(path.join(skillRoot, 'demo-skill', 'SKILL.md'), 'utf8')
    expect(mdAfterUpdate).toContain('Demo v2')

    // Source unavailable (404) preserves existing files
    failMode = '404'
    const check404 = await manager.checkUpdates()
    expect(check404[0]?.status).toBe('source-unavailable')
    await expect(manager.updateSkill('demo-skill')).rejects.toMatchObject({
      code: 'SOURCE_UNAVAILABLE',
    })
    const preservedMd = await readFile(path.join(skillRoot, 'demo-skill', 'SKILL.md'), 'utf8')
    expect(preservedMd).toContain('Demo v2')

    // Network error during checkUpdates
    failMode = 'network'
    const checkNet = await manager.checkUpdates()
    expect(checkNet[0]?.status).toBe('error')
    expect(checkNet[0]?.errorCode).toBe('NETWORK_ERROR')
  })

  it('uninstalls only managed skills and ignores unmanaged directories', async () => {
    const mockFetch: typeof globalThis.fetch = async () =>
      new Response(makeSkillPageHtml('alpha', 'Alpha skill', 'Alpha'), { status: 200 })

    const manager = new SkillManager({
      skillRoot,
      client: new SkillsShClient({ fetchImpl: mockFetch }),
    })

    // Unmanaged skill directory should not be listed or uninstalled
    const unmanagedDir = path.join(skillRoot, 'manual-skill')
    await mkdir(unmanagedDir, { recursive: true })
    await writeFile(path.join(unmanagedDir, 'SKILL.md'), '# Manual\n', 'utf8')

    await manager.installSkill({ id: 'org/repo/alpha' })
    expect((await manager.listInstalled()).map(s => s.skillId)).toEqual(['alpha'])

    await expect(manager.uninstallSkill('manual-skill')).rejects.toMatchObject({
      code: 'NOT_INSTALLED',
    })

    const res = await manager.uninstallSkill('alpha')
    expect(res).toEqual({ skillId: 'alpha', removed: true })
    expect(await manager.listInstalled()).toEqual([])
  })

  it('enforces strict path confinement and rejects traversal or symlink escapes', async () => {
    expect(() => validateSkillId('../escape')).toThrow(SkillsShError)
    expect(() => validateSkillId('a/b')).toThrow(SkillsShError)
    expect(() => validateSkillId('..\\escape')).toThrow(SkillsShError)
    expect(() => validateSkillId('.')).toThrow(SkillsShError)
    expect(() => validateSkillId('')).toThrow(SkillsShError)

    await mkdir(skillRoot, { recursive: true })
    const outsideDir = path.join(tempDir, 'outside-secret')
    await mkdir(outsideDir, { recursive: true })
    await writeFile(path.join(outsideDir, 'secret.txt'), 'do-not-touch', 'utf8')

    const escapingLink = path.join(skillRoot, 'escape-link')
    try {
      await symlink(outsideDir, escapingLink, 'junction')
      await expect(resolveConfinementTarget(skillRoot, 'escape-link')).rejects.toMatchObject({
        code: 'PATH_OUTSIDE_ROOT',
      })
    } catch (err) {
      // If OS disallows symlinks in test env, skip symlink assertion only when EPERM
      if ((err as NodeJS.ErrnoException)?.code !== 'EPERM') {
        throw err
      }
    }
  })
})
