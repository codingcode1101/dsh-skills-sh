import { createHash } from 'node:crypto'
import { SkillsShError, type SkillDetail, type SkillSearchItem } from './types.js'

const SKILLS_SH_ORIGIN = 'https://www.skills.sh'
const DEFAULT_TIMEOUT_MS = 12_000

export type FetchLike = typeof globalThis.fetch

export interface SkillsShClientOptions {
  fetchImpl?: FetchLike
  origin?: string
  timeoutMs?: number
}

interface RawSearchResponse {
  query?: string
  skills?: Array<{
    id?: string
    source?: string
    skillId?: string
    name?: string
    installs?: number
  }>
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ''))
}

function htmlProseToMarkdown(proseHtml: string): string {
  let text = proseHtml
  text = text.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_m, code: string) => {
    return `\n\`\`\`\n${decodeHtmlEntities(code).trim()}\n\`\`\`\n\n`
  })
  text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, level: string, inner: string) => {
    const hashes = '#'.repeat(Number(level))
    return `\n${hashes} ${stripTags(inner).trim()}\n\n`
  })
  text = text.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, inner: string) => {
    const lines = stripTags(inner).trim().split(/\r?\n/)
    return `\n${lines.map(l => `> ${l.trim()}`).join('\n')}\n\n`
  })
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, inner: string) => {
    return `- ${stripTags(inner).trim()}\n`
  })
  text = text.replace(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, label: string) => {
    return `[${stripTags(label).trim()}](${decodeHtmlEntities(href)})`
  })
  text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_m, inner: string) => {
    return `\`${decodeHtmlEntities(inner)}\``
  })
  text = text.replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_m, inner: string) => {
    return `**${stripTags(inner).trim()}**`
  })
  text = text.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, (_m, inner: string) => {
    return `*${stripTags(inner).trim()}*`
  })
  text = text.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_m, inner: string) => {
    return `${stripTags(inner).trim()}\n\n`
  })
  text = text.replace(/<br\s*\/?>/gi, '\n')
  text = stripTags(text)
  return text.replace(/\n{3,}/g, '\n\n').trim()
}

function extractProseHtml(html: string): string {
  const marker = 'prose-code:px-1'
  const markerIdx = html.indexOf(marker)
  if (markerIdx < 0) return ''
  const tagStart = html.indexOf('>', markerIdx)
  if (tagStart < 0) return ''
  const bodyStart = tagStart + 1

  const endMarkers = ['</div></div></div><div class="lg:col-span-4', '</div></div><aside', '<!--/$-->']
  let endIdx = -1
  for (const endMarker of endMarkers) {
    const idx = html.indexOf(endMarker, bodyStart)
    if (idx > bodyStart && (endIdx < 0 || idx < endIdx)) {
      endIdx = idx
    }
  }
  if (endIdx < 0) {
    endIdx = Math.min(html.length, bodyStart + 40_000)
  }
  return html.slice(bodyStart, endIdx)
}

function yamlQuote(value: string): string {
  const singleLine = value.replace(/\r?\n/g, ' ').trim()
  return JSON.stringify(singleLine)
}

export function normalizeSkillIdPath(id: string): { id: string; source: string; skillId: string } {
  const trimmed = id.trim().replace(/^\/+|\/+$/g, '')
  const segments = trimmed.split('/')
  if (segments.length < 2 || segments.some(s => !s || s === '.' || s === '..' || s.includes('\\'))) {
    throw new SkillsShError('INVALID_INPUT', `Invalid skills.sh identifier: "${id}"`)
  }
  const skillId = segments[segments.length - 1]!
  const source = segments.slice(0, -1).join('/')
  return { id: trimmed, source, skillId }
}

export function computeSkillHash(markdown: string): string {
  return createHash('sha256').update(markdown, 'utf8').digest('hex')
}

export class SkillsShClient {
  private readonly fetchImpl: FetchLike
  private readonly origin: string
  private readonly timeoutMs: number

  constructor(options: SkillsShClientOptions = {}) {
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch
    this.origin = (options.origin ?? SKILLS_SH_ORIGIN).replace(/\/+$/, '')
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  }

  private async fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
    try {
      return await this.fetchImpl(url, {
        ...init,
        signal: AbortSignal.timeout(this.timeoutMs),
      })
    } catch (error) {
      throw new SkillsShError(
        'NETWORK_ERROR',
        `Failed to reach skills.sh: ${error instanceof Error ? error.message : String(error)}`,
      )
    }
  }

  async searchSkills(query: string): Promise<SkillSearchItem[]> {
    const trimmed = query.trim()
    if (!trimmed) {
      return []
    }
    const url = `${this.origin}/api/search?q=${encodeURIComponent(trimmed)}`
    const res = await this.fetchWithTimeout(url, {
      headers: { accept: 'application/json' },
    })
    if (!res.ok) {
      throw new SkillsShError('UPSTREAM_ERROR', `skills.sh search returned HTTP ${res.status}`, res.status)
    }
    const data = (await res.json()) as RawSearchResponse
    const rawList = Array.isArray(data?.skills) ? data.skills : []
    return rawList
      .filter((item): item is Required<NonNullable<RawSearchResponse['skills']>[number]> =>
        Boolean(item && typeof item.id === 'string' && typeof item.skillId === 'string'),
      )
      .map(item => ({
        id: item.id,
        source: typeof item.source === 'string' ? item.source : '',
        skillId: item.skillId,
        name: typeof item.name === 'string' ? item.name : item.skillId,
        installs: typeof item.installs === 'number' ? item.installs : 0,
        pageUrl: `${this.origin}/${item.id}`,
      }))
  }

  async fetchSkillDetail(id: string, fallbackInstalls?: number): Promise<SkillDetail> {
    const parsed = normalizeSkillIdPath(id)
    const pageUrl = `${this.origin}/${parsed.id}`
    const res = await this.fetchWithTimeout(pageUrl, {
      headers: { accept: 'text/html,application/xhtml+xml' },
    })
    if (res.status === 404 || res.status === 410) {
      throw new SkillsShError('SOURCE_UNAVAILABLE', `Skill "${parsed.id}" is no longer available on skills.sh`, res.status)
    }
    if (!res.ok) {
      throw new SkillsShError('UPSTREAM_ERROR', `skills.sh page returned HTTP ${res.status}`, res.status)
    }
    const html = await res.text()
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
      ?? html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)
    const description = descMatch?.[1]
      ? decodeHtmlEntities(descMatch[1]).trim()
      : `Skill ${parsed.skillId} from ${parsed.source}`

    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i)
    const titleRaw = titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]) : ''
    const name = titleRaw.includes('—') ? titleRaw.split('—')[0]!.trim() : parsed.skillId

    const proseHtml = extractProseHtml(html)
    const bodyMarkdown = proseHtml ? htmlProseToMarkdown(proseHtml) : `# ${name}\n\n${description}`
    if (!proseHtml && !descMatch) {
      throw new SkillsShError('SOURCE_UNAVAILABLE', `Skill "${parsed.id}" page did not contain skill content`)
    }

    const skillMarkdown = `---\nname: ${parsed.skillId}\ndescription: ${yamlQuote(description)}\n---\n\n${bodyMarkdown}\n`
    const contentHash = computeSkillHash(skillMarkdown)

    return {
      id: parsed.id,
      source: parsed.source,
      skillId: parsed.skillId,
      name,
      description,
      installs: fallbackInstalls,
      pageUrl,
      skillMarkdown,
      contentHash,
    }
  }
}
