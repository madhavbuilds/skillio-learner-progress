import { describe, expect, it } from 'vitest'
import { progressStatus } from './format'

describe('progressStatus', () => {
  it('uses lesson counts, not the rounded percent', () => {
    expect(progressStatus(0, 10)).toBe('not-started')
    expect(progressStatus(4, 10)).toBe('in-progress')
    // 199 / 200 rounds to 100%, but one lesson is still left.
    expect(progressStatus(199, 200)).toBe('in-progress')
    expect(progressStatus(10, 10)).toBe('completed')
  })
})
