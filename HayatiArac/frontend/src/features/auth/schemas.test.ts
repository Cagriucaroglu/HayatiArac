import { describe, expect, it } from 'vitest'
import { otpSchema, profileSchema, registerSchema } from './schemas'

const validRegister = {
  firstName: 'Ayşe',
  lastName: 'Yılmaz',
  email: 'ayse@example.com',
  phoneCountryCode: '90',
  phoneNumber: '5551234567',
  password: 'gizli123',
  confirmPassword: 'gizli123',
}

describe('registerSchema', () => {
  it('geçerli kaydı kabul eder', () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true)
  })

  it.each(['05551234567', '555123456', '555-123-45'])('%s telefon numarasını reddeder', (phoneNumber) => {
    expect(registerSchema.safeParse({ ...validRegister, phoneNumber }).success).toBe(false)
  })

  it('şifreler eşleşmezse confirmPassword alanında hata verir', () => {
    const result = registerSchema.safeParse({ ...validRegister, confirmPassword: 'farkli123' })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword'])
  })

  it('8 karakterden kısa şifreyi reddeder', () => {
    const result = registerSchema.safeParse({ ...validRegister, password: 'gizli12', confirmPassword: 'gizli12' })

    expect(result.success).toBe(false)
  })
})

describe('otpSchema', () => {
  it.each(['12345', '1234567', 'abcdef', '12 345'])('%s kodunu reddeder', (otpCode) => {
    expect(otpSchema.safeParse({ otpCode }).success).toBe(false)
  })

  it('6 haneli kodu kabul eder', () => {
    expect(otpSchema.safeParse({ otpCode: '123456' }).success).toBe(true)
  })
})

const validProfile = {
  firstName: 'Ayşe',
  lastName: 'Yılmaz',
  city: 'İstanbul',
  district: 'Kadıköy',
  bio: 'Araba meraklısı.',
}

describe('profileSchema', () => {
  it('geçerli profili kabul eder', () => {
    expect(profileSchema.safeParse(validProfile).success).toBe(true)
  })

  it('şehir, ilçe ve hakkımda boş bırakılabilir', () => {
    expect(profileSchema.safeParse({ ...validProfile, city: '', district: ' ', bio: '' }).success).toBe(true)
  })

  it('ilçesiz şehri district alanında reddeder', () => {
    const result = profileSchema.safeParse({ ...validProfile, district: '' })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['district'])
  })

  it('şehirsiz ilçeyi city alanında reddeder', () => {
    const result = profileSchema.safeParse({ ...validProfile, city: '  ' })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['city'])
  })

  it('500 karakterden uzun hakkımda metnini reddeder', () => {
    expect(profileSchema.safeParse({ ...validProfile, bio: 'a'.repeat(501) }).success).toBe(false)
  })

  it('boş adı reddeder', () => {
    expect(profileSchema.safeParse({ ...validProfile, firstName: '   ' }).success).toBe(false)
  })
})
