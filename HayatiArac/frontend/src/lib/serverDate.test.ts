import { describe, expect, it } from 'vitest'
import { formatShortDateTime, parseServerDate } from './serverDate'

describe('parseServerDate', () => {
  it('saat dilimi olmayan tarihi UTC kabul eder', () => {
    expect(parseServerDate('2026-12-18T09:30:00').toISOString()).toBe('2026-12-18T09:30:00.000Z')
  })

  it('Z veya ofset içeren tarihe dokunmaz', () => {
    expect(parseServerDate('2026-12-18T09:30:00Z').toISOString()).toBe('2026-12-18T09:30:00.000Z')
    expect(parseServerDate('2026-12-18T12:30:00+03:00').toISOString()).toBe(
      '2026-12-18T09:30:00.000Z',
    )
  })

  it('kesirli saniyeli tarihi de UTC kabul eder', () => {
    expect(parseServerDate('2026-12-18T09:30:00.1234567').getTime()).toBe(
      Date.UTC(2026, 11, 18, 9, 30, 0, 123),
    )
  })
})

describe('formatShortDateTime', () => {
  it('bugünkü tarih için yalnızca saat gösterir', () => {
    const now = new Date('2026-12-18T15:00:00Z')
    expect(formatShortDateTime('2026-12-18T14:05:00Z', now)).toMatch(/^\d{2}:\d{2}$/)
  })

  it('önceki günler için gün ve ay gösterir', () => {
    const now = new Date('2026-12-18T15:00:00Z')
    expect(formatShortDateTime('2026-12-01T14:05:00Z', now)).toMatch(/1 Ara/)
  })

  it('geçersiz tarihte boş döner', () => {
    expect(formatShortDateTime('tarih-değil')).toBe('')
  })
})
