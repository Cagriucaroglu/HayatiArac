import { useMutation, useQueryClient } from '@tanstack/react-query'
import { favoriteKeys } from '@/features/favorites/api'
import { advertKeys, deactivateAdvert, deleteAdvert } from './api'

const DELETE_CONFIRMATION = 'Bu ilanı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.'
const DEACTIVATE_CONFIRMATION =
  'İlan yayından kaldırılacak ve aramalarda görünmeyecek. Devam etmek istiyor musunuz?'

// İlan sahibi aksiyonları (detay sayfası ve İlanlarım ortak kullanır).
// Favori listeleri de yenilenir: sunucu favori kopyasının durumunu olayla günceller.
export function useAdvertOwnerActions({ onDeleted }: { onDeleted?: (id: string) => void } = {}) {
  const queryClient = useQueryClient()

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: advertKeys.all }),
      queryClient.invalidateQueries({ queryKey: favoriteKeys.list }),
    ])

  const remove = useMutation({
    mutationFn: deleteAdvert,
    onSuccess: async (_data, id) => {
      queryClient.removeQueries({ queryKey: advertKeys.detail(id) })
      await refresh()
      onDeleted?.(id)
    },
  })

  const deactivate = useMutation({
    mutationFn: deactivateAdvert,
    onSuccess: refresh,
  })

  return {
    remove,
    deactivate,
    confirmDelete: (id: string) => {
      if (window.confirm(DELETE_CONFIRMATION)) remove.mutate(id)
    },
    confirmDeactivate: (id: string) => {
      if (window.confirm(DEACTIVATE_CONFIRMATION)) deactivate.mutate(id)
    },
  }
}
