import { describe, expect, it } from 'vitest'
import {
  RAMP_DARK,
  RAMP_LIGHT,
  graphicAt,
  interpolateOklchHex,
  rampColor,
  readableInk,
} from './ramp.ts'

describe('usage ramp', () => {
  it('holds the end colours outside the stops', () => {
    expect(graphicAt(0, RAMP_LIGHT)).toBe('#46784e')
    expect(graphicAt(39, RAMP_LIGHT)).toBe('#46784e')
    expect(graphicAt(80, RAMP_LIGHT)).toBe('#af514d')
    expect(graphicAt(100, RAMP_DARK)).toBe('#d5746a')
  })

  it('lands exactly on the middle stop', () => {
    expect(graphicAt(62, RAMP_LIGHT)).toBe('#af784e')
  })

  it('blends between stops', () => {
    const mid = graphicAt(51, RAMP_LIGHT)
    expect(['#46784e', '#af784e']).not.toContain(mid)
  })

  it('interpolates endpoints verbatim', () => {
    expect(interpolateOklchHex('#46784e', '#af784e', 0)).toBe('#46784e')
    expect(interpolateOklchHex('#46784e', '#af784e', 1)).toBe('#af784e')
  })

  it('pins rate-limited windows to the red end', () => {
    expect(rampColor(3, false, true).graphic).toBe('#af514d')
  })

  it('keeps ink readable', () => {
    expect(readableInk('#46784e', false)).toMatch(/^#[0-9a-f]{6}$/)
    expect(rampColor(50, true).ink).toMatch(/^#[0-9a-f]{6}$/)
  })
})
