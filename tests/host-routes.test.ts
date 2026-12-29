import type { IncomingMessage, ServerResponse } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { SkillManager } from '../src/core/skill-manager.js'
import { SkillsShClient } from '../src/core/skills-sh-client.js'
import { createHostRoutes } from '../src/host/routes.js'

function mockReq(method: string, url: string, body?: unknown): IncomingMessage {
  const raw = body !== undefined ? JSON.stringify(body) : ''
  const stream = Readable.from(raw ? [Buffer.from(raw, 'utf8')] : []) as unknown as IncomingMessage
  stream.method = method
  stream.url = url
  return stream
}

function mockRes(): { res: ServerResponse; result: () => { status: number; json: Record<string, unknown> } } {
  let status = 200
  let rawBody = ''
  const res = {
    writeHead(code: number) {
      status = code
      return res
    },
    end(chunk?: string | Buffer) {
      if (chunk) rawBody += chunk.toString()
      return res
    },
  } as unknown as ServerResponse
  return {
    res,
    result: () => ({ status, json: JSON.parse(rawBody) as Record<string, unknown> }),
  }
}

describe('host HTTP routes', () => {
  let tempDir: string
  let routes: ReturnType<typeof createHostRoutes>

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'dsh-skills-sh-host-'))
    const skillRoot = path.join(tempDir, 'skills')
    const mockFetch: typeof globalThis.fetch = async (input) => {
      const url = String(input)
      if (url.includes('/api/search?q=demo')) {
        return new Response(
          JSON.stringify({
            skills: [{ id: 'org/repo/demo', source: 'org/repo', skillId: 'demo', name: 'demo', installs: 42 }],
          }),
          { status: 200 },
        )
      }
      if (url.endsWith('/org/repo/demo')) {
        return new Response(
          `<title>demo — org/repo</title><meta name="description" content="Demo skill"/><div class="prose-code:px-1"><h1>Demo</h1></div></div></div></div><div class="lg:col-span-4">`,
          { status: 200 },
        )
      }
      return new Response('Not Found', { status: 404 })
    }
    const manager = new SkillManager({ skillRoot, client: new SkillsShClient({ fetchImpl: mockFetch }) })
    routes = createHostRoutes(manager)
  })

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true })
  })

  function findRoute(routePath: string) {
    const route = routes.find(r => r.path === routePath)
    if (!route) throw new Error(`Missing route ${routePath}`)
    return route.handler
  }

  it('handles search, install, duplicate 409, installed, check-updates, update, and uninstall', async () => {
    const search = findRoute('/dsh-skills-sh/search')
    const install = findRoute('/dsh-skills-sh/install')
    const installed = findRoute('/dsh-skills-sh/installed')
    const checkUpdates = findRoute('/dsh-skills-sh/check-updates')
    const update = findRoute('/dsh-skills-sh/update')
    const uninstall = findRoute('/dsh-skills-sh/uninstall')

    const r1 = mockRes()
    await search(mockReq('GET', '/dsh-skills-sh/search?q=demo'), r1.res)
    expect(r1.result().status).toBe(200)
    expect((r1.result().json.items as unknown[]).length).toBe(1)

    const r2 = mockRes()
    await install(mockReq('POST', '/dsh-skills-sh/install', { id: 'org/repo/demo', installs: 42 }), r2.res)
    expect(r2.result().status).toBe(200)

    const rDup = mockRes()
    await install(mockReq('POST', '/dsh-skills-sh/install', { id: 'org/repo/demo' }), rDup.res)
    expect(rDup.result().status).toBe(409)
    expect(rDup.result().json.errorCode).toBe('ALREADY_INSTALLED')

    const r3 = mockRes()
    await installed(mockReq('GET', '/dsh-skills-sh/installed'), r3.res)
    expect((r3.result().json.items as unknown[]).length).toBe(1)

    const r4 = mockRes()
    await checkUpdates(mockReq('POST', '/dsh-skills-sh/check-updates', {}), r4.res)
    expect(r4.result().status).toBe(200)

    const r5 = mockRes()
    await update(mockReq('POST', '/dsh-skills-sh/update', { skillId: 'demo' }), r5.res)
    expect(r5.result().status).toBe(200)

    const r6 = mockRes()
    await uninstall(mockReq('POST', '/dsh-skills-sh/uninstall', { skillId: 'demo' }), r6.res)
    expect(r6.result().status).toBe(200)
  })

  it('rejects path traversal on uninstall with HTTP 400', async () => {
    const uninstall = findRoute('/dsh-skills-sh/uninstall')
    const r = mockRes()
    await uninstall(mockReq('POST', '/dsh-skills-sh/uninstall', { skillId: '../escape' }), r.res)
    expect(r.result().status).toBe(400)
    expect(r.result().json.errorCode).toBe('INVALID_SKILL_ID')
  })
})
