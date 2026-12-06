// Backend enum'ları JSON'da string olarak gelir/gider (JsonStringEnumConverter).
// Değerler HayatiArac.Modules.Advert.Domain/Enums ile birebir aynı olmalıdır.

export const FUEL_TYPES = {
  Gasoline: 'Benzin',
  Diesel: 'Dizel',
  LPG: 'LPG',
  Hybrid: 'Hibrit',
  Electric: 'Elektrik',
} as const
export type FuelType = keyof typeof FUEL_TYPES

export const TRANSMISSION_TYPES = {
  Manual: 'Manuel',
  Automatic: 'Otomatik',
  SemiAutomatic: 'Yarı otomatik',
} as const
export type TransmissionType = keyof typeof TRANSMISSION_TYPES

export const ADVERT_CONDITIONS = {
  New: 'Sıfır',
  Used: 'İkinci el',
  Refurbished: 'Yenilenmiş',
} as const
export type AdvertCondition = keyof typeof ADVERT_CONDITIONS

export const CURRENCIES = {
  TRY: '₺ TL',
  USD: '$ USD',
  EUR: '€ EUR',
} as const
export type CurrencyCode = keyof typeof CURRENCIES

export const ADVERT_STATUSES = {
  Active: 'Yayında',
  Inactive: 'Pasif',
  Sold: 'Satıldı',
  Deleted: 'Silindi',
  Expired: 'Süresi doldu',
} as const
export type AdvertStatus = keyof typeof ADVERT_STATUSES

export function enumKeys<T extends Record<string, string>>(labels: T) {
  return Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]]
}

// Bilinmeyen bir değer gelirse (backend'e yeni enum eklenmiş olabilir) ham değer gösterilir.
export function enumLabel(labels: Record<string, string>, value: string): string {
  return labels[value] ?? value
}

export function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${amount.toLocaleString('tr-TR')} ${currency}`
  }
}

export const numberFormatter = new Intl.NumberFormat('tr-TR')
export const dateFormatter = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' })
