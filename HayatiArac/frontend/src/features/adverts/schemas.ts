import { z } from 'zod'
import {
  ADVERT_CONDITIONS,
  CURRENCIES,
  enumKeys,
  FUEL_TYPES,
  TRANSMISSION_TYPES,
} from '@/lib/enums'
import { safeUrl } from '@/lib/safeUrl'
import type { CreateAdvertRequest, SearchAdvertsRequest, UpdateAdvertRequest } from './types'

// Kurallar CreateAdvertCommandValidator / UpdateAdvertCommandValidator'ı aynalar.
// Asıl doğrulama backend'dedir; bunlar kullanıcıya erken geri bildirim içindir.

export const MAX_IMAGE_COUNT = 10
const MAX_URL_LENGTH = 2048
export const PAGE_SIZE = 12

const currentYear = () => new Date().getFullYear()

const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} gereklidir.`).max(max, `${label} en fazla ${max} karakter olabilir.`)

const advertBaseSchema = z.object({
  title: requiredText('Başlık', 200),
  description: requiredText('Açıklama', 5000),
  price: z.number({ error: 'Fiyat gereklidir.' }).positive("Fiyat 0'dan büyük olmalıdır."),
  currency: z.enum(enumKeys(CURRENCIES)),
  city: requiredText('Şehir', 100),
  district: z.string().trim().max(100, 'İlçe en fazla 100 karakter olabilir.'),
  brand: requiredText('Marka', 100),
  model: requiredText('Model', 100),
  year: z
    .number({ error: 'Yıl gereklidir.' })
    .int('Yıl tam sayı olmalıdır.')
    .refine((year) => year >= 1900 && year <= currentYear(), {
      message: `Yıl 1900 ile ${currentYear()} arasında olmalıdır.`,
    }),
  mileage: z
    .number({ error: 'Kilometre gereklidir.' })
    .int('Kilometre tam sayı olmalıdır.')
    .min(0, 'Kilometre 0 veya daha büyük olmalıdır.'),
  fuelType: z.enum(enumKeys(FUEL_TYPES)),
  transmissionType: z.enum(enumKeys(TRANSMISSION_TYPES)),
  hasHeavyDamageRecord: z.boolean(),
})

// Görseller formda satır başına bir URL olarak girilir.
export function parseImageUrls(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export const createAdvertSchema = advertBaseSchema.extend({
  condition: z.enum(enumKeys(ADVERT_CONDITIONS)),
  categoryId: z.string().min(1, 'Kategori seçimi gereklidir.'),
  showPhoneNumber: z.boolean(),
  imageUrlsText: z.string().superRefine((text, ctx) => {
    const urls = parseImageUrls(text)
    if (urls.length > MAX_IMAGE_COUNT) {
      ctx.addIssue({ code: 'custom', message: `En fazla ${MAX_IMAGE_COUNT} görsel eklenebilir.` })
    }
    const invalid = urls.find((url) => url.length > MAX_URL_LENGTH || !safeUrl(url))
    if (invalid) {
      ctx.addIssue({ code: 'custom', message: `Geçerli bir https:// adresi değil: ${invalid.slice(0, 80)}` })
    }
  }),
})
export type CreateAdvertInput = z.infer<typeof createAdvertSchema>

export const updateAdvertSchema = advertBaseSchema
export type UpdateAdvertInput = z.infer<typeof updateAdvertSchema>

// Gönderilen alanlar açıkça listelenir: yalnızca formda kullanılan alanlar sunucuya gitmez.
export function toCreateRequest(input: CreateAdvertInput): CreateAdvertRequest {
  const { imageUrlsText, ...rest } = input
  return { ...rest, imageUrls: parseImageUrls(imageUrlsText) }
}

// Form, oluşturmaya özgü alanları da taşıyabilir; güncellemede yalnızca backend'in kabul ettikleri gider.
export function toUpdateRequest(id: string, input: UpdateAdvertInput): UpdateAdvertRequest {
  return {
    id,
    title: input.title,
    description: input.description,
    price: input.price,
    currency: input.currency,
    city: input.city,
    district: input.district,
    brand: input.brand,
    model: input.model,
    year: input.year,
    mileage: input.mileage,
    fuelType: input.fuelType,
    transmissionType: input.transmissionType,
    hasHeavyDamageRecord: input.hasHeavyDamageRecord,
  }
}

// Düzenleme formu aynı alanları kullanır; değiştirilemeyen alanlar (kategori, görseller) zorunlu değildir.
export const editAdvertFormSchema = createAdvertSchema.extend({
  categoryId: z.string(),
  imageUrlsText: z.string(),
})

// ---- Arama filtreleri <-> URL query ----
// Filtreler URL'de tutulur (paylaşılabilir, geri tuşu çalışır). URL kullanıcı girdisidir:
// geçersiz değerler sessizce yok sayılır, hiçbir değer doğrulanmadan API'ye gitmez.

export type SearchFilters = Omit<SearchAdvertsRequest, 'pageNumber' | 'pageSize'>

const TEXT_FILTERS = ['searchTerm', 'categoryId', 'city', 'brand', 'model'] as const
const NUMBER_FILTERS = ['minPrice', 'maxPrice', 'minYear', 'maxYear', 'maxMileage'] as const
const MAX_TEXT_FILTER = 100
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Route parametresi (/ilan/:id) API'ye gitmeden önce GUID biçiminde olmalı.
export function isGuid(value: string): boolean {
  return GUID.test(value)
}

function isKeyOf<T extends Record<string, string>>(labels: T, value: string | null): value is keyof T & string {
  return value !== null && Object.hasOwn(labels, value)
}

export function filtersFromParams(params: URLSearchParams): { filters: SearchFilters; page: number } {
  const filters: SearchFilters = {}

  for (const key of TEXT_FILTERS) {
    const value = params.get(key)?.trim()
    if (!value || value.length > MAX_TEXT_FILTER) continue
    if (key === 'categoryId' && !GUID.test(value)) continue
    filters[key] = value
  }

  for (const key of NUMBER_FILTERS) {
    const raw = params.get(key)
    if (!raw) continue
    const value = Number(raw)
    if (Number.isFinite(value) && value >= 0) filters[key] = value
  }

  const fuelType = params.get('fuelType')
  if (isKeyOf(FUEL_TYPES, fuelType)) filters.fuelType = fuelType
  const transmissionType = params.get('transmissionType')
  if (isKeyOf(TRANSMISSION_TYPES, transmissionType)) filters.transmissionType = transmissionType

  const damage = params.get('hasHeavyDamageRecord')
  if (damage === 'true' || damage === 'false') filters.hasHeavyDamageRecord = damage === 'true'

  const page = Number(params.get('page'))
  return { filters, page: Number.isInteger(page) && page >= 1 ? page : 1 }
}

export function filtersToParams(filters: SearchFilters, page = 1): URLSearchParams {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '') continue
    params.set(key, String(value))
  }
  if (page > 1) params.set('page', String(page))
  return params
}
