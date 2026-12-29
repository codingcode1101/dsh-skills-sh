export interface CordisContext {
  inject(deps: string[], callback: (ctx: CordisContext) => void): void
  get<T = unknown>(key: string): T | undefined
  webServer?: {
    register(route: {
      kind: 'exact'
      path: string
      handler: (req: unknown, res: unknown) => Promise<void> | void
    }): void
  }
}

export const name = 'dsh-skills-sh'

export function apply(_ctx: CordisContext): void {
  // Host routes implemented in Issue #3
}
