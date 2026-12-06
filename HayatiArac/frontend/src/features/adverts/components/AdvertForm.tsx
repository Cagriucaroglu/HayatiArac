import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, type DefaultValues, type Path } from 'react-hook-form'
import { ErrorAlert } from '@/components/ErrorAlert'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { ApiError } from '@/lib/api/errors'
import { ADVERT_CONDITIONS, CURRENCIES, FUEL_TYPES, TRANSMISSION_TYPES } from '@/lib/enums'
import { fieldA11y } from '@/lib/fieldA11y'
import { createAdvertSchema, editAdvertFormSchema, MAX_IMAGE_COUNT, type CreateAdvertInput } from '../schemas'

type AdvertFormProps = {
  mode: 'create' | 'edit'
  // Sayısal alanlar boş başlayabilsin diye kısmi değer kabul edilir.
  defaultValues: DefaultValues<CreateAdvertInput>
  categories: { id: string; label: string }[]
  submitLabel: string
  pendingLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: CreateAdvertInput) => void
}

type FieldName = Path<CreateAdvertInput>

const FORM_FIELDS = [
  'title', 'description', 'price', 'currency', 'city', 'district', 'condition', 'categoryId',
  'brand', 'model', 'year', 'mileage', 'fuelType', 'transmissionType',
] as const satisfies readonly FieldName[]

// Backend alan adı → form alanı. "imageUrls[3]" gibi anahtarlar görsel alanına yazılır.
function toFormField(key: string): FieldName | undefined {
  if (key.startsWith('imageUrls')) return 'imageUrlsText'
  return FORM_FIELDS.find((field) => field === key)
}

const selectOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ))

export function AdvertForm({
  mode,
  defaultValues,
  categories,
  submitLabel,
  pendingLabel,
  isPending,
  error,
  onSubmit,
}: AdvertFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateAdvertInput>({
    resolver: zodResolver(mode === 'create' ? createAdvertSchema : (editAdvertFormSchema as typeof createAdvertSchema)),
    defaultValues,
  })

  // Sunucunun alan bazlı doğrulama hataları ilgili alanın altına yazılır.
  useEffect(() => {
    if (!(error instanceof ApiError)) return
    for (const [key, messages] of Object.entries(error.fieldErrors)) {
      const field = toFormField(key)
      if (field && messages[0]) setError(field, { type: 'server', message: messages[0] })
    }
  }, [error, setError])

  const hasMappedFieldErrors =
    error instanceof ApiError && Object.keys(error.fieldErrors).some((key) => toFormField(key))

  const field = (name: FieldName) => fieldA11y(name, errors[name]?.message)

  return (
    <form className="grid gap-6" noValidate onSubmit={handleSubmit(onSubmit)}>
      {error != null && !hasMappedFieldErrors && <ErrorAlert error={error} />}

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-lg font-medium">İlan</legend>
        <FormField id="title" label="Başlık" error={errors.title?.message}>
          <Input maxLength={200} {...field('title')} {...register('title')} />
        </FormField>
        <FormField id="description" label="Açıklama" error={errors.description?.message}>
          <Textarea rows={6} maxLength={5000} {...field('description')} {...register('description')} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <FormField id="price" label="Fiyat" error={errors.price?.message}>
            <Input
              type="number"
              min={1}
              step="any"
              inputMode="decimal"
              {...field('price')}
              {...register('price', { valueAsNumber: true })}
            />
          </FormField>
          <FormField id="currency" label="Para birimi" error={errors.currency?.message}>
            <NativeSelect {...field('currency')} {...register('currency')}>
              {selectOptions(CURRENCIES)}
            </NativeSelect>
          </FormField>
        </div>
        {mode === 'create' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="categoryId" label="Kategori" error={errors.categoryId?.message}>
              <NativeSelect {...field('categoryId')} {...register('categoryId')}>
                <option value="">Seçin</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
            <FormField id="condition" label="Durum" error={errors.condition?.message}>
              <NativeSelect {...field('condition')} {...register('condition')}>
                {selectOptions(ADVERT_CONDITIONS)}
              </NativeSelect>
            </FormField>
          </div>
        )}
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-lg font-medium">Araç</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="brand" label="Marka" error={errors.brand?.message}>
            <Input maxLength={100} {...field('brand')} {...register('brand')} />
          </FormField>
          <FormField id="model" label="Model" error={errors.model?.message}>
            <Input maxLength={100} {...field('model')} {...register('model')} />
          </FormField>
          <FormField id="year" label="Yıl" error={errors.year?.message}>
            <Input
              type="number"
              min={1900}
              max={new Date().getFullYear()}
              inputMode="numeric"
              {...field('year')}
              {...register('year', { valueAsNumber: true })}
            />
          </FormField>
          <FormField id="mileage" label="Kilometre" error={errors.mileage?.message}>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              {...field('mileage')}
              {...register('mileage', { valueAsNumber: true })}
            />
          </FormField>
          <FormField id="fuelType" label="Yakıt" error={errors.fuelType?.message}>
            <NativeSelect {...field('fuelType')} {...register('fuelType')}>
              {selectOptions(FUEL_TYPES)}
            </NativeSelect>
          </FormField>
          <FormField id="transmissionType" label="Vites" error={errors.transmissionType?.message}>
            <NativeSelect {...field('transmissionType')} {...register('transmissionType')}>
              {selectOptions(TRANSMISSION_TYPES)}
            </NativeSelect>
          </FormField>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" {...register('hasHeavyDamageRecord')} />
          Ağır hasar kaydı var
        </label>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-lg font-medium">Konum</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="city" label="Şehir" error={errors.city?.message}>
            <Input maxLength={100} autoComplete="address-level1" {...field('city')} {...register('city')} />
          </FormField>
          <FormField id="district" label="İlçe (isteğe bağlı)" error={errors.district?.message}>
            <Input maxLength={100} autoComplete="address-level2" {...field('district')} {...register('district')} />
          </FormField>
        </div>
      </fieldset>

      {mode === 'create' ? (
        <fieldset className="grid gap-4">
          <legend className="mb-2 text-lg font-medium">Görseller ve iletişim</legend>
          <FormField
            id="imageUrlsText"
            label={`Görsel adresleri (her satıra bir https:// adresi, en fazla ${MAX_IMAGE_COUNT})`}
            error={errors.imageUrlsText?.message}
          >
            <Textarea
              rows={4}
              placeholder="https://..."
              spellCheck={false}
              {...field('imageUrlsText')}
              {...register('imageUrlsText')}
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4" {...register('showPhoneNumber')} />
            Telefon numaram ilanda görünsün
          </label>
        </fieldset>
      ) : (
        <p className="text-sm text-muted-foreground">
          Kategori, durum, görseller ve telefon tercihi ilan verildikten sonra değiştirilemez.
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? pendingLabel : submitLabel}
      </Button>
    </form>
  )
}
