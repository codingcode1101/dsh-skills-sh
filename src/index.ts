import { SkillManager } from './core/skill-manager.js'
import { createHostRoutes, type WebServerLike } from './host/routes.js'

export interface CordisContext {
  inject(deps: string[], callback: (ctx: CordisContext & { webServer: WebServerLike }) => void): void
  get<T = unknown>(key: string): T | undefined
}

export const name = 'dsh-skills-sh'

export function apply(ctx: CordisContext): void {
  const manager = new SkillManager()
  ctx.inject(['webServer'], (webCtx) => {
    for (const route of createHostRoutes(manager)) {
      webCtx.webServer.register(route)
    }
  })
}

export { SkillManager } from './core/skill-manager.js'
export { SkillsShClient } from './core/skills-sh-client.js'
export { SkillsShError } from './core/types.js'
