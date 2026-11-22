import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/api/errors'
import { pendingFromNotVerifiedError } from './pendingVerification'

const userId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'

function notVerified(extra: Record<string, unknown>) {
  return new ApiError(400, { detail: 'Hesabiniz dogrulanmamis.', code: 'Auth.AccountNotVerified', ...extra })
}

describe('pendingFromNotVerifiedError', () => {
  it('doğrulanmamış hesap yanıtından doğrulama bilgisini çıkarır', () => {
    const error = notVerified({ userId, email: 'a@test.com', emailVerified: true, phoneVerified: false })

    expect(pendingFromNotVerifiedError(error)).toEqual({
      userId,
      email: 'a@test.com',
      emailVerified: true,
      phoneVerified: false,
      codesJustSent: false,
    })
  })

  it('başka hata kodlarında null döner', () => {
    const error = new ApiError(400, { code: 'Auth.InvalidCredentials', userId })

    expect(pendingFromNotVerifiedError(error)).toBeNull()
  })

  it('ek alanlar eksik veya bozuksa null döner', () => {
    expect(pendingFromNotVerifiedError(notVerified({}))).toBeNull()
    expect(pendingFromNotVerifiedError(notVerified({ userId: 'not-a-guid', email: 'a@test.com', emailVerified: false, phoneVerified: false }))).toBeNull()
  })
})
