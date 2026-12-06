import { apiRequest } from '@/lib/api/client'

// Backend: HayatiArac.Modules.Favorite.Application/DTOs/FavoriteDto.cs
export type Favorite = {
  advertId: string
  title: string
  brand: string
  model: string
  year: number
  mileage: number
  price: number
  currency: string
  city: string
  status: string
  imageUrls: string[]
  favoritedAt: string
}

export const favoriteKeys = {
  list: ['favorites'] as const,
}

export function getFavorites(signal?: AbortSignal) {
  return apiRequest<Favorite[]>('/api/favorites', { signal })
}

export function addFavorite(advertId: string) {
  return apiRequest<void>(`/api/favorites/${encodeURIComponent(advertId)}`, { method: 'POST' })
}

export function removeFavorite(advertId: string) {
  return apiRequest<void>(`/api/favorites/${encodeURIComponent(advertId)}`, { method: 'DELETE' })
}
