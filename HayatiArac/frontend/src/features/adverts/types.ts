import type { AdvertCondition, CurrencyCode, FuelType, TransmissionType } from '@/lib/enums'

// Backend: HayatiArac.Modules.Advert.Application/DTOs/AdvertDto.cs
// Enum alanları string gelir; bilinmeyen değer gelebileceği için geniş tip (string) tutulur.
export type Advert = {
  id: string
  title: string
  description: string
  price: number
  currency: string
  city: string
  district: string
  status: string
  condition: string
  categoryName: string
  categoryId: string
  ownerDisplayName: string
  ownerUserId: string
  ownerPhoneNumber: string | null
  showPhoneNumber: boolean
  imageUrls: string[]
  createdAt: string
  expiresAt: string
  updatedAt: string | null
  brand: string
  model: string
  year: number
  mileage: number
  fuelType: string
  transmissionType: string
  hasHeavyDamageRecord: boolean
}

// Backend: DTOs/PagedResultDto.cs
export type PagedResult<T> = {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
}

// Backend: DTOs/CategoryDto.cs
export type Category = {
  id: string
  name: string
  slug: string
  description: string | null
  parentCategoryId: string | null
  displayOrder: number
  subCategories: Category[]
}

// Backend: DTOs/SearchAdvertsRequestDto.cs (status gönderilmez; sunucu zaten yok sayar)
export type SearchAdvertsRequest = {
  searchTerm?: string
  categoryId?: string
  city?: string
  minPrice?: number
  maxPrice?: number
  brand?: string
  model?: string
  minYear?: number
  maxYear?: number
  maxMileage?: number
  fuelType?: FuelType
  transmissionType?: TransmissionType
  hasHeavyDamageRecord?: boolean
  pageNumber: number
  pageSize: number
}

// Backend: DTOs/CreateAdvertDto.cs
export type CreateAdvertRequest = {
  title: string
  description: string
  price: number
  currency: CurrencyCode
  city: string
  district: string
  condition: AdvertCondition
  categoryId: string
  brand: string
  model: string
  year: number
  mileage: number
  fuelType: FuelType
  transmissionType: TransmissionType
  hasHeavyDamageRecord: boolean
  showPhoneNumber: boolean
  imageUrls: string[]
}

// Backend: DTOs/UpdateAdvertDto.cs — kategori, durum, görseller ve telefon tercihi güncellenemez.
export type UpdateAdvertRequest = {
  id: string
  title: string
  description: string
  price: number
  currency: CurrencyCode
  city: string
  district: string
  brand: string
  model: string
  year: number
  mileage: number
  fuelType: FuelType
  transmissionType: TransmissionType
  hasHeavyDamageRecord: boolean
}
