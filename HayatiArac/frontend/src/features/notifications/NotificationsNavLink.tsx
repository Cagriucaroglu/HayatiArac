import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  getNotifications,
  NOTIFICATIONS_REFETCH_MS,
  notificationKeys,
  unreadNotificationCount,
} from './api'

// Başlıktaki zil simgesi; okunmamış bildirim varsa sayısını gösterir.
export function NotificationsNavLink() {
  const { data } = useQuery({
    queryKey: notificationKeys.list,
    queryFn: ({ signal }) => getNotifications(signal),
    refetchInterval: NOTIFICATIONS_REFETCH_MS,
  })
  const unread = unreadNotificationCount(data)
  const label = unread > 0 ? `Bildirimler, ${unread} okunmamış` : 'Bildirimler'

  return (
    <Button variant="ghost" size="icon" className="relative" asChild>
      <Link to="/bildirimler" aria-label={label} title="Bildirimler">
        <Bell aria-hidden />
        {unread > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-destructive px-1 text-center text-[10px] leading-4 font-medium text-white"
            aria-hidden
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>
    </Button>
  )
}
