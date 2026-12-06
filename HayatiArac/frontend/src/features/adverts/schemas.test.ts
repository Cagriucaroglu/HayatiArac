import { describe, expect, it } from 'vitest'
import { flattenCategories } from './api'
import {
  createAdvertSchema,
  editAdvertFormSchema,
  filtersFromParams,
  filtersToParams,
  isGuid,
  toCreateRequest,
  toUpdateRequest,
  type CreateAdvertInput,
} from './schemas'
import type { Category } from './types'

const CATEGORY_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'

const validAdvert: CreateAdvertInput = {
  title: 'Temiz aile aracı',
  description: 'Bakımları yetkili serviste yapıldı.',
  price: 850000,
  currency: 'TRY',
  city: 'İstanbul',
  district: 'Kadıköy',
  condition: 'Used',
  categoryId: CATEGORY_ID,
  brand: 'Renault',
  model: 'Clio',
  year: 2019,
  mileage: 75000,
  fuelType: 'Gasoline',
  transmissionType: 'Manual',
  hasHeavyDamageRecord: false,
  showPhoneNumber: true,
  imageUrlsText: 'https://cdn.example.com/1.jpg\n\n  https://cdn.example.com/2.jpg  ',
}

describe('createAdvertSchema', () => {
  it('geçerli ilanı kabul eder', () => {
    expect(createAdvertSchema.safeParse(validAdvert).success).toBe(true)
  })

  it.each([
    ['boş başlık', { title: '   ' }],
    ['201 karakterlik başlık', { title: 'a'.repeat(201) }],
    ['sıfır fiyat', { price: 0 }],
    ['boş fiyat (NaN)', { price: Number.NaN }],
    ['1899 yılı', { year: 1899 }],
    ['gelecek yıl', { year: new Date().getFullYear() + 1 }],
    ['negatif kilometre', { mileage: -1 }],
    ['kategorisiz', { categoryId: '' }],
    ['101 karakterlik şehir', { city: 'a'.repeat(101) }],
    ['bilinmeyen yakıt', { fuelType: 'Coal' }],
  ])('%s reddedilir', (_, override) => {
    expect(createAdvertSchema.safeParse({ ...validAdvert, ...override }).success).toBe(false)
  })

  it.each(['javascript:alert(1)', 'http://example.com/a.jpg', 'data:image/png;base64,AAAA', '/göreli.jpg'])(
    '%s görsel adresini reddeder',
    (url) => {
      expect(createAdvertSchema.safeParse({ ...validAdvert, imageUrlsText: url }).success).toBe(false)
    },
  )

  it('10 görselden fazlasını reddeder', () => {
    const imageUrlsText = Array.from({ length: 11 }, (_, i) => `https://cdn.example.com/${i}.jpg`).join('\n')
    expect(createAdvertSchema.safeParse({ ...validAdvert, imageUrlsText }).success).toBe(false)
  })
})

describe('istek dönüşümleri', () => {
  it('görsel metnini boş satırları atarak listeye çevirir', () => {
    const request = toCreateRequest(validAdvert)
    expect(request.imageUrls).toEqual(['https://cdn.example.com/1.jpg', 'https://cdn.example.com/2.jpg'])
    expect(request).not.toHaveProperty('imageUrlsText')
  })

  it('güncelleme isteğine yalnızca backend alanlarını koyar', () => {
    const request = toUpdateRequest(CATEGORY_ID, validAdvert)
    expect(Object.keys(request).sort()).toEqual(
      [
        'id', 'title', 'description', 'price', 'currency', 'city', 'district', 'brand', 'model',
        'year', 'mileage', 'fuelType', 'transmissionType', 'hasHeavyDamageRecord',
      ].sort(),
    )
  })

  it('düzenleme formu kategori ve görsel istemez', () => {
    expect(editAdvertFormSchema.safeParse({ ...validAdvert, categoryId: '', imageUrlsText: '' }).success).toBe(true)
  })
})

describe('arama filtreleri <-> URL', () => {
  it('geçerli filtreleri okur', () => {
    const params = new URLSearchParams(
      `searchTerm=clio&categoryId=${CATEGORY_ID}&minPrice=100&maxYear=2020&fuelType=Diesel&hasHeavyDamageRecord=false&page=3`,
    )
    expect(filtersFromParams(params)).toEqual({
      filters: {
        searchTerm: 'clio',
        categoryId: CATEGORY_ID,
        minPrice: 100,
        maxYear: 2020,
        fuelType: 'Diesel',
        hasHeavyDamageRecord: false,
      },
      page: 3,
    })
  })

  it('geçersiz değerleri yok sayar', () => {
    const params = new URLSearchParams(
      'categoryId=abc&minPrice=-5&maxPrice=xyz&fuelType=toString&transmissionType=__proto__&hasHeavyDamageRecord=1&page=0&status=Deleted',
    )
    expect(filtersFromParams(params)).toEqual({ filters: {}, page: 1 })
  })

  it('100 karakterden uzun metin filtresini yok sayar', () => {
    expect(filtersFromParams(new URLSearchParams(`brand=${'a'.repeat(101)}`)).filters).toEqual({})
  })

  it('URL\'e yazıp geri okuyunca aynı filtreleri verir', () => {
    const filters = { brand: 'Fiat', maxMileage: 100000, hasHeavyDamageRecord: true }
    const params = filtersToParams(filters, 2)
    expect(params.get('page')).toBe('2')
    expect(filtersFromParams(params)).toEqual({ filters, page: 2 })
  })

  it('ilk sayfada page parametresi yazmaz', () => {
    expect(filtersToParams({ city: 'Ankara' }).toString()).toBe('city=Ankara')
  })
})

describe('yardımcılar', () => {
  it('GUID biçimini doğrular', () => {
    expect(isGuid(CATEGORY_ID)).toBe(true)
    expect(isGuid('../users/me')).toBe(false)
  })

  it('kategori ağacını sıralı ve girintili düz listeye çevirir', () => {
    const child: Category = {
      id: 'c', name: 'Sedan', slug: 'sedan', description: null, parentCategoryId: 'a', displayOrder: 1, subCategories: [],
    }
    const tree: Category[] = [
      { id: 'b', name: 'Motosiklet', slug: 'moto', description: null, parentCategoryId: null, displayOrder: 2, subCategories: [] },
      { id: 'a', name: 'Otomobil', slug: 'oto', description: null, parentCategoryId: null, displayOrder: 1, subCategories: [child] },
    ]
    expect(flattenCategories(tree)).toEqual([
      { id: 'a', label: 'Otomobil' },
      { id: 'c', label: '  Sedan' },
      { id: 'b', label: 'Motosiklet' },
    ])
  })
})
