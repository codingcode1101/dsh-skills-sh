import type { IncomingMessage, ServerResponse } from 'node:http'
import { SkillManager } from '../core/skill-manager.js'
import { SkillsShError, type SkillsShErrorCode } from '../core/types.js'

export interface WebServerRoute {
  kind: 'exact'
  path: string
  handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>
}

export interface WebServerLike {
  register(route: WebServerRoute): void
}

const MAX_BODY_BYTES = 1024 * 1024

function statusForErrorCode(code: SkillsShErrorCode): number {
  switch (code) {
    case 'INVALID_INPUT':
    case 'INVALID_SKILL_ID':
    case 'PATH_OUTSIDE_ROOT':
      return 400
    case 'NOT_INSTALLED':
    case 'SOURCE_UNAVAILABLE':
      return 404
    case 'ALREADY_INSTALLED':
      return 409
    case 'NETWORK_ERROR':
    case 'UPSTREAM_ERROR':
    case 'UPDATE_FAILED':
      return 502
  }
}

export function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(body)
}

export async function readJsonBody<T = Record<string, unknown>>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array)
    total += buf.length
    if (total > MAX_BODY_BYTES) {
      throw new SkillsShError('INVALID_INPUT', 'Request body too large')
    }
    chunks.push(buf)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {} as T
  try {
    return JSON.parse(raw) as T
  } catch {
    throw new SkillsShError('INVALID_INPUT', 'Invalid JSON request body')
  }
}

function handleError(res: ServerResponse, error: unknown): void {
  if (error instanceof SkillsShError) {
    sendJson(res, statusForErrorCode(error.code), {
      ok: false,
      errorCode: error.code,
      message: error.message,
    })
    return
  }
  sendJson(res, 500, {
    ok: false,
    errorCode: 'INTERNAL_ERROR',
    message: error instanceof Error ? error.message : String(error),
  })
}

function requireMethod(req: IncomingMessage, method: string): void {
  if ((req.method ?? 'GET').toUpperCase() !== method) {
    throw new SkillsShError('INVALID_INPUT', `Method ${req.method} not allowed, expected ${method}`)
  }
}

export function createHostRoutes(manager: SkillManager): WebServerRoute[] {
  return [
    {
      kind: 'exact',
      path: '/dsh-skills-sh/search',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'GET')
          const url = new URL(req.url ?? '/', 'http://localhost')
          const q = url.searchParams.get('q') ?? ''
          const items = await manager.searchSkills(q)
          sendJson(res, 200, { ok: true, items, skillRoot: manager.skillRoot })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
    {
      kind: 'exact',
      path: '/dsh-skills-sh/detail',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'GET')
          const url = new URL(req.url ?? '/', 'http://localhost')
          const id = url.searchParams.get('id') ?? ''
          if (!id.trim()) {
            throw new SkillsShError('INVALID_INPUT', 'Missing required query parameter: id')
          }
          const detail = await manager.getSkillDetail(id)
          sendJson(res, 200, { ok: true, detail })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
    {
      kind: 'exact',
      path: '/dsh-skills-sh/installed',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'GET')
          const items = await manager.listInstalled()
          sendJson(res, 200, { ok: true, items, skillRoot: manager.skillRoot })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
    {
      kind: 'exact',
      path: '/dsh-skills-sh/install',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'POST')
          const body = await readJsonBody<{ id?: string; overwrite?: boolean; installs?: number }>(req)
          if (!body.id || typeof body.id !== 'string') {
            throw new SkillsShError('INVALID_INPUT', 'Missing required field: id')
          }
          const record = await manager.installSkill({
            id: body.id,
            overwrite: Boolean(body.overwrite),
            installs: typeof body.installs === 'number' ? body.installs : undefined,
          })
          sendJson(res, 200, { ok: true, record })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
    {
      kind: 'exact',
      path: '/dsh-skills-sh/check-updates',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'POST')
          const body = await readJsonBody<{ skillIds?: string[] }>(req)
          const results = await manager.checkUpdates(
            Array.isArray(body.skillIds) ? body.skillIds : undefined,
          )
          sendJson(res, 200, { ok: true, results })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
    {
      kind: 'exact',
      path: '/dsh-skills-sh/update',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'POST')
          const body = await readJsonBody<{ skillId?: string }>(req)
          if (!body.skillId || typeof body.skillId !== 'string') {
            throw new SkillsShError('INVALID_INPUT', 'Missing required field: skillId')
          }
          const record = await manager.updateSkill(body.skillId)
          sendJson(res, 200, { ok: true, record })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
    {
      kind: 'exact',
      path: '/dsh-skills-sh/uninstall',
      handler: async (req, res) => {
        try {
          requireMethod(req, 'POST')
          const body = await readJsonBody<{ skillId?: string }>(req)
          if (!body.skillId || typeof body.skillId !== 'string') {
            throw new SkillsShError('INVALID_INPUT', 'Missing required field: skillId')
          }
          const result = await manager.uninstallSkill(body.skillId)
          sendJson(res, 200, { ok: true, result })
        } catch (error) {
          handleError(res, error)
        }
      },
    },
  ]
}
