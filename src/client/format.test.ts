import { describe, expect, it } from 'vitest'
import { formatClock, formatDuration } from './format.ts'

describe('formatDuration', () => {
  it('formats seconds below a minute and clamps negatives to zero', () => {
    expect(formatDuration(0)).toBe('0s')
    expect(formatDuration(45)).toBe('45s')
    expect(formatDuration(59.9)).toBe('59s')
    expect(formatDuration(-5)).toBe('0s')
  })

  it('formats minutes below an hour', () => {
    expect(formatDuration(60)).toBe('1m')
    expect(formatDuration(3599)).toBe('59m')
  })

  it('formats hours with an optional minutes part', () => {
    expect(formatDuration(3600)).toBe('1h')
    expect(formatDuration(5400)).toBe('1h 30m')
    expect(formatDuration(86_399)).toBe('23h 59m')
  })

  it('formats days with an optional hours part', () => {
    expect(formatDuration(86_400)).toBe('1d')
    expect(formatDuration(90_000)).toBe('1d 1h')
    expect(formatDuration(172_800)).toBe('2d')
  })
})

describe('formatClock', () => {
  it('formats a local epoch-ms time as zero-padded HH:MM', () => {
    expect(formatClock(new Date(2026, 0, 2, 3, 4, 5).getTime())).toBe('03:04')
  })

  it('pads midnight', () => {
    expect(formatClock(new Date(2026, 0, 2, 0, 5).getTime())).toBe('00:05')
  })
})
