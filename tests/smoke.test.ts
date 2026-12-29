import { describe, expect, it } from 'vitest'
import { name } from '../src/index.js'

describe('dsh-skills-sh scaffold', () => {
  it('exports plugin name', () => {
    expect(name).toBe('dsh-skills-sh')
  })
})
