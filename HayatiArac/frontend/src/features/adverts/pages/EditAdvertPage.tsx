import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ApiError } from '@/lib/api/errors'
import { useAuth } from '@/lib/auth/useAuth'
import { enumKeys, CURRENCIES, FUEL_TYPES, TRANSMISSION_TYPES, ADVERT_CONDITIONS } from '@/lib/enums'
import { advertKeys, getAdvert, updateAdvert } from '../api'
import { AdvertForm } from '../components/AdvertForm'
import { isGuid, toUpdateRequest, type CreateAdvertInput } from '../schemas'
import type { Advert } from '../types'

// Sunucudan gelen enum değeri tanınmıyorsa formda ilk seçenek gösterilir.
function pick<T extends string>(allowed: readonly T[], value: string): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : allowed[0]!
}

function toFormValues(advert: Advert): CreateAdvertInput {
  return {
    title: advert.title,
    description: advert.description,
    price: advert.price,
    currency: pick(enumKeys(CURRENCIES), advert.currency),
    city: advert.city,
    district: advert.district,
    condition: pick(enumKeys(ADVERT_CONDITIONS), advert.condition),
    categoryId: advert.categoryId,
    brand: advert.brand,
    model: advert.model,
    year: advert.year,
    mileage: advert.mileage,
    fuelType: pick(enumKeys(FUEL_TYPES), advert.fuelType),
    transmissionType: pick(enumKeys(TRANSMISSION_TYPES), advert.transmissionType),
    hasHeavyDamageRecord: advert.hasHeavyDamageRecord,
    showPhoneNumber: advert.showPhoneNumber,
    imageUrlsText: '',
  }
}

export function EditAdvertPage() {
  const { id = '' } = useParams()
  const validId = isGuid(id)
  const auth = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isPending, error } = useQuery({
    queryKey: advertKeys.detail(id),
    queryFn: ({ signal }) => getAdvert(id, signal),
    enabled: validId,
  })

  const mutation = useMutation({
    mutationFn: updateAdvert,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: advertKeys.all })
      void navigate(`/ilan/${id}`, { replace: true })
    },
  })

  if (!validId || (error instanceof ApiError && error.status === 404)) {
    return <p className="text-muted-foreground">İlan bulunamadı.</p>
  }
  if (error) return <ErrorAlert error={error} />
  if (isPending) return <p className="text-muted-foreground">Yükleniyor…</p>

  // Asıl yetki kontrolü backend'de (Advert.NotOwner → 403); burada yalnızca formu göstermiyoruz.
  const isOwner =
    auth.status === 'authenticated' &&
    auth.session.user.userId.toLowerCase() === data.ownerUserId.toLowerCase()
  if (!isOwner) {
    return (
      <section className="grid gap-2">
        <p>Bu ilanı düzenleme yetkiniz yok.</p>
        <Link to={`/ilan/${id}`} className="underline underline-offset-4">
          İlana dön
        </Link>
      </section>
    )
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>İlanı düzenle</CardTitle>
      </CardHeader>
      <CardContent>
        <AdvertForm
          mode="edit"
          defaultValues={toFormValues(data)}
          categories={[]}
          submitLabel="Değişiklikleri kaydet"
          pendingLabel="Kaydediliyor…"
          isPending={mutation.isPending}
          error={mutation.error}
          onSubmit={(values) => mutation.mutate(toUpdateRequest(id, values))}
        />
      </CardContent>
    </Card>
  )
}
