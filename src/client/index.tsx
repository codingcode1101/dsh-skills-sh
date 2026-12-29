import React from 'react'

export const inject = ['slots']

export function apply(ctx: {
  slots: {
    inject(slot: string, fn: () => unknown): void
    register(spec: Record<string, unknown>, render: () => React.ReactNode): unknown
  }
}): void {
  ctx.slots.inject('settings.section', () =>
    ctx.slots.register(
      {
        name: 'settings.section',
        id: 'codingcode1101:dsh-skills-sh',
        order: 9000,
        label: () => 'Skills.sh',
      },
      () => React.createElement('div', null, 'Skills.sh Manager'),
    ),
  )
}
