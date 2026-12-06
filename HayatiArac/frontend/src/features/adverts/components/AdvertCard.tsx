import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Card, CardContent } from '@/components/ui/card'
import { enumLabel, formatPrice, FUEL_TYPES, numberFormatter, TRANSMISSION_TYPES } from '@/lib/enums'
import { safeUrl } from '@/lib/safeUrl'

export type AdvertCardData = {
  id: string
  title: string
  brand: string
  model: string
  year: number
  mileage: number
  price: number
  currency: string
  city: string
  imageUrls: string[]
  fuelType?: string
  transmissionType?: string
}

// İlan metinleri her zaman düz metin olarak render edilir; görsel yalnızca https ise gösterilir.
export function AdvertCard({ advert, footer }: { advert: AdvertCardData; footer?: ReactNode }) {
  const image = safeUrl(advert.imageUrls[0])
  const specs = [
    String(advert.year),
    `${numberFormatter.format(advert.mileage)} km`,
    advert.fuelType && enumLabel(FUEL_TYPES, advert.fuelType),
    advert.transmissionType && enumLabel(TRANSMISSION_TYPES, advert.transmissionType),
  ].filter(Boolean)

  return (
    <Card className="overflow-hidden pt-0">
      <Link to={`/ilan/${advert.id}`} className="grid gap-3 focus-visible:outline-none">
        <div className="aspect-[4/3] bg-muted">
          {image ? (
            <img
              src={image}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Görsel yok
            </div>
          )}
        </div>
        <CardContent className="grid gap-1">
          <p className="text-lg font-semibold">{formatPrice(advert.price, advert.currency)}</p>
          <h2 className="line-clamp-2 font-medium">{advert.title}</h2>
          <p className="text-sm text-muted-foreground">
            {advert.brand} {advert.model}
          </p>
          <p className="text-sm text-muted-foreground">{specs.join(' · ')}</p>
          <p className="text-sm text-muted-foreground">{advert.city}</p>
        </CardContent>
      </Link>
      {footer && <CardContent>{footer}</CardContent>}
    </Card>
  )
}
