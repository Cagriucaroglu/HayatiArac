import { isGuid } from '@/features/adverts/schemas'
import { apiRequest } from '@/lib/api/client'

// Backend: HayatiArac.Modules.Notification.Application/DTOs/NotificationDto.cs
// type, NotificationType enum'unun adıdır (NewMessage, AdvertExpired, AdvertFavorited).
export type AppNotification = {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  relatedEntityId: string | null
  createdAt: string
}

// Yeni bildirimler için SignalR (/hubs/notifications) yerine şimdilik düzenli aralıkla yeniden sorgulanır.
export const NOTIFICATIONS_REFETCH_MS = 30_000

export const notificationKeys = {
  list: ['notifications'] as const,
}

export function getNotifications(signal?: AbortSignal) {
  return apiRequest<AppNotification[]>('/api/notifications', { signal })
}

export function markNotificationAsRead(id: string) {
  return apiRequest<void>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' })
}

export function markAllNotificationsAsRead() {
  return apiRequest<void>('/api/notifications/read-all', { method: 'PATCH' })
}

export function unreadNotificationCount(notifications: AppNotification[] | undefined): number {
  return notifications?.filter((notification) => !notification.isRead).length ?? 0
}

// Bildirime tıklanınca gidilecek sayfa. İlgili kayıt yoksa ya da tür bilinmiyorsa null.
export function notificationLink(notification: AppNotification): string | null {
  const relatedId = notification.relatedEntityId
  if (!relatedId || !isGuid(relatedId)) return null

  switch (notification.type) {
    case 'NewMessage':
      return `/mesajlar/${relatedId}`
    case 'AdvertExpired':
      // Süresi dolan ilan herkese açık sayfada görünmeyebilir; sahibi İlanlarım'dan yönetir.
      return '/ilanlarim'
    case 'AdvertFavorited':
      return `/ilan/${relatedId}`
    default:
      return null
  }
}
