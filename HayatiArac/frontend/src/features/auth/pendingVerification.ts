import { z } from 'zod'
import { ApiError } from '@/lib/api/errors'

// Doğrulama sayfası userId'yi sayfa yenilense de bilmeli. userId bir sır değildir (token değil);
// yine de yalnızca sekme ömrü boyunca sessionStorage'da tutulur ve doğrulama bitince silinir.
// İki giriş yolu var: kayıttan hemen sonra (kodlar az önce gönderildi) veya doğrulanmamış
// hesapla login denemesinden sonra (kodların süresi dolmuş olabilir).
const STORAGE_KEY = 'hayatiarac.pendingVerification'

const pendingSchema = z.object({
  userId: z.uuid(),
  email: z.string(),
  emailVerified: z.boolean(),
  phoneVerified: z.boolean(),
  codesJustSent: z.boolean(),
})
export type PendingVerification = z.infer<typeof pendingSchema>

// Login'in "Auth.AccountNotVerified" yanıtındaki ek alanlar (backend LoginCommandHandler).
const notVerifiedDetailsSchema = z.object({
  userId: z.uuid(),
  email: z.string(),
  emailVerified: z.boolean(),
  phoneVerified: z.boolean(),
})

export function pendingFromNotVerifiedError(error: unknown): PendingVerification | null {
  if (!(error instanceof ApiError) || error.code !== 'Auth.AccountNotVerified') return null
  const parsed = notVerifiedDetailsSchema.safeParse(error.details)
  return parsed.success ? { ...parsed.data, codesJustSent: false } : null
}

export function savePendingVerification(value: PendingVerification) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Depolama kapalı olabilir (gizli mod vb.); doğrulama sayfası bunu ayrıca ele alır.
  }
}

export function readPendingVerification(): PendingVerification | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = pendingSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export function clearPendingVerification() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Yok sayılır.
  }
}
