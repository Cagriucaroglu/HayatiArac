import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api/errors'
import { useAuth } from '@/lib/auth/useAuth'
import { addFavorite, favoriteKeys, getFavorites, removeFavorite } from './api'

// Favori durumu kullanıcının favori listesinden okunur (tek sorgu, tüm butonlar paylaşır).
export function FavoriteButton({ advertId }: { advertId: string }) {
  const { status } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const authenticated = status === 'authenticated'

  const favorites = useQuery({
    queryKey: favoriteKeys.list,
    queryFn: ({ signal }) => getFavorites(signal),
    enabled: authenticated,
  })
  const isFavorite = favorites.data?.some((favorite) => favorite.advertId === advertId) ?? false

  const mutation = useMutation({
    mutationFn: (add: boolean) => (add ? addFavorite(advertId) : removeFavorite(advertId)),
    // Zaten ekli / zaten kaldırılmış (409/404) durumunda da liste sunucudan tazelenir; durum kendiliğinden düzelir.
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoriteKeys.list }),
  })

  if (status === 'loading') return null

  function handleClick() {
    if (!authenticated) {
      const redirect = encodeURIComponent(`${location.pathname}${location.search}`)
      void navigate(`/giris?redirect=${redirect}`)
      return
    }
    mutation.mutate(!isFavorite)
  }

  const conflictOnly =
    mutation.error instanceof ApiError && (mutation.error.status === 404 || mutation.error.status === 409)

  return (
    <div className="grid gap-1">
      <Button
        type="button"
        variant={isFavorite ? 'secondary' : 'outline'}
        aria-pressed={isFavorite}
        disabled={mutation.isPending || (authenticated && favorites.isPending)}
        onClick={handleClick}
      >
        <Heart className={isFavorite ? 'fill-current' : undefined} aria-hidden />
        {isFavorite ? 'Favorilerde' : 'Favorilere ekle'}
      </Button>
      {mutation.error && !conflictOnly && (
        <p role="alert" className="text-sm text-destructive">
          {mutation.error instanceof ApiError ? mutation.error.message : 'İşlem başarısız oldu.'}
        </p>
      )}
    </div>
  )
}
