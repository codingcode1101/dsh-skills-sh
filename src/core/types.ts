export type SkillsShErrorCode =
  | 'INVALID_INPUT'
  | 'INVALID_SKILL_ID'
  | 'PATH_OUTSIDE_ROOT'
  | 'NETWORK_ERROR'
  | 'UPSTREAM_ERROR'
  | 'SOURCE_UNAVAILABLE'
  | 'ALREADY_INSTALLED'
  | 'NOT_INSTALLED'
  | 'UPDATE_FAILED'

export class SkillsShError extends Error {
  readonly code: SkillsShErrorCode
  readonly status?: number

  constructor(code: SkillsShErrorCode, message: string, status?: number) {
    super(message)
    this.name = 'SkillsShError'
    this.code = code
    this.status = status
  }
}

export interface SkillSearchItem {
  id: string
  source: string
  skillId: string
  name: string
  installs: number
  pageUrl: string
  description?: string
  installed?: boolean
}

export interface SkillDetail {
  id: string
  source: string
  skillId: string
  name: string
  description: string
  installs?: number
  pageUrl: string
  skillMarkdown: string
  contentHash: string
}

export interface ManagedSkillRecord {
  id: string
  skillId: string
  name: string
  description: string
  source: string
  installs: number
  pageUrl: string
  contentHash: string
  installedAt: string
  updatedAt: string
}

export type SkillUpdateStatus =
  | 'up-to-date'
  | 'update-available'
  | 'source-unavailable'
  | 'error'

export interface SkillUpdateCheckItem {
  skillId: string
  id: string
  name: string
  status: SkillUpdateStatus
  currentHash: string
  remoteHash?: string
  remoteDescription?: string
  errorCode?: SkillsShErrorCode
  message?: string
}
