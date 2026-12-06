import type { FormEvent, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { FUEL_TYPES, TRANSMISSION_TYPES } from '@/lib/enums'
import { filtersFromParams, type SearchFilters } from '../schemas'

type FilterPanelProps = {
  filters: SearchFilters
  categories: { id: string; label: string }[]
  onApply: (filters: SearchFilters) => void
}

// Form kontrolsüzdür: değerler gönderimde okunur ve URL ayrıştırıcısıyla aynı kurallardan geçirilir.
// URL değişince (geri tuşu, "Temizle") üst bileşen key ile formu yeniden oluşturur.
export function FilterPanel({ filters, categories, onApply }: FilterPanelProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === 'string' && value.trim()) params.set(key, value.trim())
    }
    onApply(filtersFromParams(params).filters)
  }

  const value = (key: keyof SearchFilters) => {
    const current = filters[key]
    return current === undefined ? '' : String(current)
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" aria-label="İlan filtreleri">
      <Field id="searchTerm" label="Arama">
        <Input id="searchTerm" name="searchTerm" type="search" maxLength={100} defaultValue={value('searchTerm')} />
      </Field>

      <Field id="categoryId" label="Kategori">
        <NativeSelect id="categoryId" name="categoryId" defaultValue={value('categoryId')}>
          <option value="">Tümü</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field id="brand" label="Marka">
          <Input id="brand" name="brand" maxLength={100} defaultValue={value('brand')} />
        </Field>
        <Field id="model" label="Model">
          <Input id="model" name="model" maxLength={100} defaultValue={value('model')} />
        </Field>
      </div>

      <Field id="city" label="Şehir">
        <Input id="city" name="city" maxLength={100} defaultValue={value('city')} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field id="minPrice" label="En az fiyat">
          <Input id="minPrice" name="minPrice" type="number" min={0} inputMode="numeric" defaultValue={value('minPrice')} />
        </Field>
        <Field id="maxPrice" label="En çok fiyat">
          <Input id="maxPrice" name="maxPrice" type="number" min={0} inputMode="numeric" defaultValue={value('maxPrice')} />
        </Field>
        <Field id="minYear" label="En eski yıl">
          <Input id="minYear" name="minYear" type="number" min={1900} inputMode="numeric" defaultValue={value('minYear')} />
        </Field>
        <Field id="maxYear" label="En yeni yıl">
          <Input id="maxYear" name="maxYear" type="number" min={1900} inputMode="numeric" defaultValue={value('maxYear')} />
        </Field>
      </div>

      <Field id="maxMileage" label="En çok kilometre">
        <Input id="maxMileage" name="maxMileage" type="number" min={0} inputMode="numeric" defaultValue={value('maxMileage')} />
      </Field>

      <Field id="fuelType" label="Yakıt">
        <NativeSelect id="fuelType" name="fuelType" defaultValue={value('fuelType')}>
          <option value="">Tümü</option>
          {Object.entries(FUEL_TYPES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Field id="transmissionType" label="Vites">
        <NativeSelect id="transmissionType" name="transmissionType" defaultValue={value('transmissionType')}>
          <option value="">Tümü</option>
          {Object.entries(TRANSMISSION_TYPES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Field id="hasHeavyDamageRecord" label="Ağır hasar kaydı">
        <NativeSelect id="hasHeavyDamageRecord" name="hasHeavyDamageRecord" defaultValue={value('hasHeavyDamageRecord')}>
          <option value="">Fark etmez</option>
          <option value="false">Yok</option>
          <option value="true">Var</option>
        </NativeSelect>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Button type="submit">Ara</Button>
        <Button type="button" variant="outline" onClick={() => onApply({})}>
          Temizle
        </Button>
      </div>
    </form>
  )
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}
