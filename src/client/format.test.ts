/**
 * Unit tests for the compact duration and clock formatters.
 * @module @koco-co/dsh-ocgo-usage/client/format.test
 */

import { describe, expect, it } from 'vitest'
import { formatClock, formatDuration } from './format.ts'

describe('formatDuration', () => {
  it.each([
    [-5, '0s'],
    [0, '0s'],
    [45, '45s'],
    [59.9, '59s'],
    [60, '1m'],
    [3599, '59m'],
    [3600, '1h'],
    [4980, '1h 23m'],
    [7200, '2h'],
    [86_399, '23h 59m'],
    [86_400, '1d'],
    [104_400, '1d 5h'],
    [129_600, '1d 12h'],
  ])('formats %ss as %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected)
  })
})

describe('formatClock', () => {
  it('formats local hours and minutes with two digits', () => {
    expect(formatClock(new Date(2026, 0, 2, 3, 4, 5).getTime())).toBe('03:04')
    expect(formatClock(new Date(2026, 0, 2, 0, 0, 0).getTime())).toBe('00:00')
    expect(formatClock(new Date(2026, 0, 2, 23, 59, 0).getTime())).toBe('23:59')
  })
})
