import { apiRequest } from '@/lib/api/client'
import type {
  Advert,
  Category,
  CreateAdvertRequest,
  PagedResult,
  SearchAdvertsRequest,
  UpdateAdvertRequest,
} from './types'

export const advertKeys = {
  all: ['adverts'] as const,
  search: (request: SearchAdvertsRequest) => ['adverts', 'search', request] as const,
  detail: (id: string) => ['adverts', 'detail', id] as const,
  mine: (page: number) => ['adverts', 'mine', page] as const,
  categories: ['adverts', 'categories'] as const,
}

export function searchAdverts(request: SearchAdvertsRequest, signal?: AbortSignal) {
  return apiRequest<PagedResult<Advert>>('/api/adverts/search', { method: 'POST', body: request, signal })
}

// id route parametresinden gelir; path'e gömülmeden önce encode edilir.
export function getAdvert(id: string, signal?: AbortSignal) {
  return apiRequest<Advert>(`/api/adverts/${encodeURIComponent(id)}`, { signal })
}

export function getCategories(signal?: AbortSignal) {
  return apiRequest<Category[]>('/api/adverts/categories', { signal })
}

export function createAdvert(request: CreateAdvertRequest) {
  return apiRequest<{ id: string }>('/api/adverts', { method: 'POST', body: request })
}

export function updateAdvert(request: UpdateAdvertRequest) {
  return apiRequest<void>(`/api/adverts/${encodeURIComponent(request.id)}`, { method: 'PUT', body: request })
}

export const MY_ADVERTS_PAGE_SIZE = 12

export function getMyAdverts(page: number, signal?: AbortSignal) {
  const params = new URLSearchParams({ pageNumber: String(page), pageSize: String(MY_ADVERTS_PAGE_SIZE) })
  return apiRequest<PagedResult<Advert>>(`/api/adverts/mine?${params}`, { signal })
}

export function deactivateAdvert(id: string) {
  return apiRequest<void>(`/api/adverts/${encodeURIComponent(id)}/deactivate`, { method: 'POST' })
}

export function deleteAdvert(id: string) {
  return apiRequest<void>(`/api/adverts/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

// Kategori ağacını <select> için düz listeye çevirir; alt kategoriler girintiyle gösterilir.
export function flattenCategories(categories: Category[], depth = 0): { id: string; label: string }[] {
  return [...categories]
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name, 'tr'))
    .flatMap((category) => [
      { id: category.id, label: `${'  '.repeat(depth)}${category.name}` },
      ...flattenCategories(category.subCategories, depth + 1),
    ])
}
