import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FavoriteButton } from '@/features/favorites/FavoriteButton'
import { ContactSeller } from '@/features/messaging/components/ContactSeller'
import { ApiError } from '@/lib/api/errors'
import { useAuth } from '@/lib/auth/useAuth'
import {
  ADVERT_CONDITIONS,
  ADVERT_STATUSES,
  dateFormatter,
  enumLabel,
  formatPrice,
  FUEL_TYPES,
  numberFormatter,
  TRANSMISSION_TYPES,
} from '@/lib/enums'
import { safeUrl } from '@/lib/safeUrl'
import { advertKeys, getAdvert } from '../api'
import { isGuid } from '../schemas'
import type { Advert } from '../types'
import { useAdvertOwnerActions } from '../useAdvertOwnerActions'

export function AdvertDetailPage() {
  const { id = '' } = useParams()
  const validId = isGuid(id)

  const { data, isPending, error } = useQuery({
    queryKey: advertKeys.detail(id),
    queryFn: ({ signal }) => getAdvert(id, signal),
    enabled: validId,
  })

  if (!validId || (error instanceof ApiError && error.status === 404)) return <AdvertNotFound />
  if (error) return <ErrorAlert error={error} />
  if (isPending) return <p className="text-muted-foreground">Yükleniyor…</p>

  return <AdvertDetail advert={data} />
}

function AdvertNotFound() {
  return (
    <section className="grid gap-2">
      <h1 className="text-2xl font-semibold">İlan bulunamadı</h1>
      <p className="text-muted-foreground">İlan kaldırılmış veya hiç var olmamış olabilir.</p>
      <Link to="/" className="underline underline-offset-4">
        İlanlara dön
      </Link>
    </section>
  )
}

function AdvertDetail({ advert }: { advert: Advert }) {
  const auth = useAuth()
  // UI'da gizleme kolaylık içindir; düzenleme/silme yetkisini backend ayrıca kontrol eder.
  const isOwner =
    auth.status === 'authenticated' &&
    auth.session.user.userId.toLowerCase() === advert.ownerUserId.toLowerCase()

  const specs: [string, string][] = [
    ['Marka', advert.brand],
    ['Model', advert.model],
    ['Yıl', String(advert.year)],
    ['Kilometre', `${numberFormatter.format(advert.mileage)} km`],
    ['Yakıt', enumLabel(FUEL_TYPES, advert.fuelType)],
    ['Vites', enumLabel(TRANSMISSION_TYPES, advert.transmissionType)],
    ['Durum', enumLabel(ADVERT_CONDITIONS, advert.condition)],
    ['Ağır hasar kaydı', advert.hasHeavyDamageRecord ? 'Var' : 'Yok'],
    ['Kategori', advert.categoryName],
    ['Konum', [advert.city, advert.district].filter(Boolean).join(' / ')],
    ['İlan tarihi', dateFormatter.format(new Date(advert.createdAt))],
    ['Yayın bitişi', dateFormatter.format(new Date(advert.expiresAt))],
  ]

  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="grid content-start gap-4">
        <Gallery imageUrls={advert.imageUrls} />

        <div className="grid gap-1">
          {advert.status !== 'Active' && (
            <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
              Bu ilan şu an yayında değil ({enumLabel(ADVERT_STATUSES, advert.status)}).
            </p>
          )}
          <h1 className="text-2xl font-semibold break-words">{advert.title}</h1>
          <p className="text-2xl font-semibold">{formatPrice(advert.price, advert.currency)}</p>
        </div>

        <section className="grid gap-2">
          <h2 className="text-lg font-medium">Açıklama</h2>
          {/* Düz metin: HTML yorumlanmaz, satır sonları korunur. */}
          <p className="whitespace-pre-line break-words">{advert.description}</p>
        </section>
      </div>

      <aside className="grid content-start gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Satıcı</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <p>{advert.ownerDisplayName}</p>
            <PhoneNumber value={advert.ownerPhoneNumber} />
            {!isOwner && <FavoriteButton advertId={advert.id} />}
            {!isOwner && advert.status === 'Active' && <ContactSeller advert={advert} />}
            {isOwner && <OwnerActions advertId={advert.id} isActive={advert.status === 'Active'} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Araç bilgileri</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {specs.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="break-words">{value || '—'}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </aside>
    </article>
  )
}

function Gallery({ imageUrls }: { imageUrls: string[] }) {
  // Yalnızca https görseller; diğerleri hiç render edilmez.
  const images = imageUrls.map(safeUrl).filter((url): url is string => url !== null)
  const [selected, setSelected] = useState(0)
  const current = images[selected] ?? images[0]

  if (!current) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-muted text-muted-foreground">
        Görsel yok
      </div>
    )
  }

  return (
    <div className="grid gap-2">
      <img
        src={current}
        alt="İlan görseli"
        referrerPolicy="no-referrer"
        className="aspect-[4/3] w-full rounded-xl bg-muted object-contain"
      />
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto">
          {images.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Görsel ${index + 1}`}
                aria-current={index === selected}
                className="block size-16 overflow-hidden rounded-md border-2 border-transparent aria-[current=true]:border-primary"
              >
                <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function PhoneNumber({ value }: { value: string | null }) {
  if (!value) return <p className="text-sm text-muted-foreground">Satıcı telefon numarasını paylaşmıyor.</p>
  // tel: bağlantısına yalnızca rakam ve baştaki + girer.
  const digits = value.replace(/[^\d+]/g, '')
  return (
    <a href={`tel:${digits}`} className="font-medium underline underline-offset-4">
      {value}
    </a>
  )
}

function OwnerActions({ advertId, isActive }: { advertId: string; isActive: boolean }) {
  const navigate = useNavigate()
  const { remove, deactivate, confirmDelete, confirmDeactivate } = useAdvertOwnerActions({
    onDeleted: () => void navigate('/', { replace: true }),
  })
  const busy = remove.isPending || deactivate.isPending

  return (
    <div className="grid gap-2">
      <Button asChild variant="outline">
        <Link to={`/ilan/${advertId}/duzenle`}>Düzenle</Link>
      </Button>
      {isActive && (
        <Button variant="outline" disabled={busy} onClick={() => confirmDeactivate(advertId)}>
          {deactivate.isPending ? 'Kaldırılıyor…' : 'Yayından kaldır'}
        </Button>
      )}
      <Button variant="destructive" disabled={busy} onClick={() => confirmDelete(advertId)}>
        {remove.isPending ? 'Siliniyor…' : 'İlanı sil'}
      </Button>
      <ErrorAlert error={remove.error ?? deactivate.error} />
      <Link to="/ilanlarim" className="text-sm underline underline-offset-4">
        Tüm ilanlarım
      </Link>
    </div>
  )
}
