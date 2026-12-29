import { lstat, mkdir, realpath } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { SkillsShError } from './types.js'

const SKILL_ID_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/

export function resolveDshSkillRoot(dshHome?: string): string {
  const home = dshHome?.trim() || process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh')
  return path.resolve(home, 'skills')
}

export function validateSkillId(skillId: string): string {
  const trimmed = skillId.trim()
  if (!SKILL_ID_PATTERN.test(trimmed)) {
    throw new SkillsShError(
      'INVALID_SKILL_ID',
      `Invalid skillId "${skillId}". Must match ${SKILL_ID_PATTERN.source}.`,
    )
  }
  return trimmed
}

function isInsideRoot(rootPath: string, candidatePath: string): boolean {
  const rel = path.relative(rootPath, candidatePath)
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel)
}

export async function resolveConfinementTarget(
  skillRoot: string,
  skillId: string,
  options: { ensureRoot?: boolean } = {},
): Promise<{ rootRealPath: string; targetPath: string }> {
  const safeId = validateSkillId(skillId)
  const resolvedRoot = path.resolve(skillRoot)

  if (options.ensureRoot) {
    await mkdir(resolvedRoot, { recursive: true })
  }

  let rootRealPath = resolvedRoot
  try {
    const rootStat = await lstat(resolvedRoot)
    if (rootStat.isSymbolicLink()) {
      rootRealPath = await realpath(resolvedRoot)
    } else {
      rootRealPath = await realpath(resolvedRoot)
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      throw error
    }
  }

  const targetPath = path.resolve(rootRealPath, safeId)
  if (!isInsideRoot(rootRealPath, targetPath)) {
    throw new SkillsShError(
      'PATH_OUTSIDE_ROOT',
      `Target path "${targetPath}" escapes DSH skill root "${rootRealPath}".`,
    )
  }

  try {
    const targetStat = await lstat(targetPath)
    if (targetStat.isSymbolicLink()) {
      const targetReal = await realpath(targetPath)
      if (!isInsideRoot(rootRealPath, targetReal)) {
        throw new SkillsShError(
          'PATH_OUTSIDE_ROOT',
          `Symlink target "${targetReal}" escapes DSH skill root "${rootRealPath}".`,
        )
      }
    }
  } catch (error) {
    if (error instanceof SkillsShError) throw error
    if ((error as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      throw error
    }
  }

  return { rootRealPath, targetPath }
}

export async function assertFileInsideTarget(targetDir: string, fileName: string): Promise<string> {
  const filePath = path.resolve(targetDir, fileName)
  if (!isInsideRoot(targetDir, filePath)) {
    throw new SkillsShError(
      'PATH_OUTSIDE_ROOT',
      `File path "${filePath}" escapes skill directory "${targetDir}".`,
    )
  }
  try {
    const st = await lstat(filePath)
    if (st.isSymbolicLink()) {
      const real = await realpath(filePath)
      if (!isInsideRoot(targetDir, real)) {
        throw new SkillsShError(
          'PATH_OUTSIDE_ROOT',
          `Symlink file "${real}" escapes skill directory "${targetDir}".`,
        )
      }
    }
  } catch (error) {
    if (error instanceof SkillsShError) throw error
    if ((error as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      throw error
    }
  }
  return filePath
}
