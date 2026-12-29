import { access, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  assertFileInsideTarget,
  resolveConfinementTarget,
  resolveDshSkillRoot,
} from './path-safety.js'
import { SkillsShClient } from './skills-sh-client.js'
import {
  SkillsShError,
  type ManagedSkillRecord,
  type SkillDetail,
  type SkillSearchItem,
  type SkillUpdateCheckItem,
} from './types.js'

const METADATA_FILE = '.dsh-skills-sh.json'
const SKILL_FILE = 'SKILL.md'

export interface SkillManagerOptions {
  skillRoot?: string
  dshHome?: string
  client?: SkillsShClient
}

export interface InstallSkillInput {
  id: string
  overwrite?: boolean
  installs?: number
}

export class SkillManager {
  readonly skillRoot: string
  private readonly client: SkillsShClient

  constructor(options: SkillManagerOptions = {}) {
    this.skillRoot = options.skillRoot ? path.resolve(options.skillRoot) : resolveDshSkillRoot(options.dshHome)
    this.client = options.client ?? new SkillsShClient()
  }

  async searchSkills(query: string): Promise<SkillSearchItem[]> {
    const [results, installed] = await Promise.all([
      this.client.searchSkills(query),
      this.listInstalled(),
    ])
    const installedIds = new Set(installed.map(item => item.id))
    return results.map(item => ({
      ...item,
      installed: installedIds.has(item.id),
    }))
  }

  async getSkillDetail(id: string, installs?: number): Promise<SkillDetail> {
    return this.client.fetchSkillDetail(id, installs)
  }

  async listInstalled(): Promise<ManagedSkillRecord[]> {
    let entries
    try {
      entries = await readdir(this.skillRoot, { withFileTypes: true })
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return []
      }
      throw error
    }

    const records: ManagedSkillRecord[] = []
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      try {
        const { targetPath } = await resolveConfinementTarget(this.skillRoot, entry.name)
        const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE)
        const skillPath = await assertFileInsideTarget(targetPath, SKILL_FILE)
        await access(skillPath)
        const raw = await readFile(metaPath, 'utf8')
        const parsed = JSON.parse(raw) as ManagedSkillRecord
        if (parsed && typeof parsed.id === 'string' && typeof parsed.skillId === 'string') {
          records.push(parsed)
        }
      } catch {
        // Ignore unmanaged directories or invalid entries safely
      }
    }

    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }

  async installSkill(input: InstallSkillInput): Promise<ManagedSkillRecord> {
    const detail = await this.client.fetchSkillDetail(input.id, input.installs)
    const { targetPath } = await resolveConfinementTarget(this.skillRoot, detail.skillId, {
      ensureRoot: true,
    })

    const skillPath = await assertFileInsideTarget(targetPath, SKILL_FILE)
    const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE)

    let exists = false
    try {
      await access(targetPath)
      exists = true
    } catch {
      exists = false
    }

    if (exists && !input.overwrite) {
      throw new SkillsShError(
        'ALREADY_INSTALLED',
        `Skill "${detail.skillId}" is already installed. Confirm overwrite to replace it.`,
      )
    }

    const { mkdir } = await import('node:fs/promises')
    await mkdir(targetPath, { recursive: true })

    let previousInstalledAt: string | undefined
    if (exists) {
      try {
        const prev = JSON.parse(await readFile(metaPath, 'utf8')) as Partial<ManagedSkillRecord>
        previousInstalledAt = typeof prev.installedAt === 'string' ? prev.installedAt : undefined
      } catch {
        // Ignore missing or malformed previous metadata when overwriting
      }
    }

    const now = new Date().toISOString()
    const record: ManagedSkillRecord = {
      id: detail.id,
      skillId: detail.skillId,
      name: detail.name,
      description: detail.description,
      source: detail.source,
      installs: input.installs ?? detail.installs ?? 0,
      pageUrl: detail.pageUrl,
      contentHash: detail.contentHash,
      installedAt: previousInstalledAt ?? now,
      updatedAt: now,
    }

    await writeFile(skillPath, detail.skillMarkdown, 'utf8')
    await writeFile(metaPath, JSON.stringify(record, null, 2) + '\n', 'utf8')
    return record
  }

  async checkUpdates(skillIds?: string[]): Promise<SkillUpdateCheckItem[]> {
    const installed = await this.listInstalled()
    const targetSet = skillIds?.length ? new Set(skillIds) : undefined
    const targets = targetSet ? installed.filter(item => targetSet.has(item.skillId)) : installed

    const results: SkillUpdateCheckItem[] = []
    for (const record of targets) {
      try {
        const detail = await this.client.fetchSkillDetail(record.id, record.installs)
        const changed =
          detail.contentHash !== record.contentHash || detail.description !== record.description
        results.push({
          skillId: record.skillId,
          id: record.id,
          name: record.name,
          status: changed ? 'update-available' : 'up-to-date',
          currentHash: record.contentHash,
          remoteHash: detail.contentHash,
          remoteDescription: detail.description,
        })
      } catch (error) {
        if (error instanceof SkillsShError && error.code === 'SOURCE_UNAVAILABLE') {
          results.push({
            skillId: record.skillId,
            id: record.id,
            name: record.name,
            status: 'source-unavailable',
            currentHash: record.contentHash,
            errorCode: error.code,
            message: error.message,
          })
        } else {
          const code = error instanceof SkillsShError ? error.code : 'NETWORK_ERROR'
          results.push({
            skillId: record.skillId,
            id: record.id,
            name: record.name,
            status: 'error',
            currentHash: record.contentHash,
            errorCode: code,
            message: error instanceof Error ? error.message : String(error),
          })
        }
      }
    }
    return results
  }

  async updateSkill(skillId: string): Promise<ManagedSkillRecord> {
    const { targetPath } = await resolveConfinementTarget(this.skillRoot, skillId)
    const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE)
    const skillPath = await assertFileInsideTarget(targetPath, SKILL_FILE)

    let current: ManagedSkillRecord
    try {
      current = JSON.parse(await readFile(metaPath, 'utf8')) as ManagedSkillRecord
    } catch {
      throw new SkillsShError('NOT_INSTALLED', `Managed skill "${skillId}" is not installed.`)
    }

    let detail: SkillDetail
    try {
      detail = await this.client.fetchSkillDetail(current.id, current.installs)
    } catch (error) {
      if (error instanceof SkillsShError) throw error
      throw new SkillsShError(
        'UPDATE_FAILED',
        `Failed to update "${skillId}": ${error instanceof Error ? error.message : String(error)}`,
      )
    }

    const updated: ManagedSkillRecord = {
      ...current,
      name: detail.name,
      description: detail.description,
      pageUrl: detail.pageUrl,
      contentHash: detail.contentHash,
      updatedAt: new Date().toISOString(),
    }

    await writeFile(skillPath, detail.skillMarkdown, 'utf8')
    await writeFile(metaPath, JSON.stringify(updated, null, 2) + '\n', 'utf8')
    return updated
  }

  async uninstallSkill(skillId: string): Promise<{ skillId: string; removed: boolean }> {
    const { targetPath } = await resolveConfinementTarget(this.skillRoot, skillId)
    const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE)

    try {
      await access(metaPath)
    } catch {
      throw new SkillsShError('NOT_INSTALLED', `Managed skill "${skillId}" is not installed.`)
    }

    await rm(targetPath, { recursive: true, force: false })
    return { skillId, removed: true }
  }
}
