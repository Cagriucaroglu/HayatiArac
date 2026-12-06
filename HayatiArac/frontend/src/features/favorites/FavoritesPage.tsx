import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import { AdvertCard } from '@/features/adverts/components/AdvertCard'
import { ADVERT_STATUSES, enumLabel } from '@/lib/enums'
import { favoriteKeys, getFavorites, removeFavorite } from './api'

export function FavoritesPage() {
  const queryClient = useQueryClient()
  const { data, isPending, error } = useQuery({
    queryKey: favoriteKeys.list,
    queryFn: ({ signal }) => getFavorites(signal),
  })

  const remove = useMutation({
    mutationFn: removeFavorite,
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoriteKeys.list }),
  })

  if (isPending) return <p className="text-muted-foreground">Yükleniyor…</p>
  if (error) return <ErrorAlert error={error} />

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Favorilerim</h1>
      <ErrorAlert error={remove.error} />

      {data.length === 0 ? (
        <p className="text-muted-foreground">
          Henüz favori ilanınız yok.{' '}
          <Link to="/" className="text-foreground underline underline-offset-4">
            İlanlara göz atın
          </Link>
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {data.map((favorite) => (
            <li key={favorite.advertId}>
              <AdvertCard
                advert={{ ...favorite, id: favorite.advertId }}
                footer={
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">
                      {favorite.status !== 'Active' && enumLabel(ADVERT_STATUSES, favorite.status)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={remove.isPending && remove.variables === favorite.advertId}
                      onClick={() => remove.mutate(favorite.advertId)}
                    >
                      Kaldır
                    </Button>
                  </div>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
