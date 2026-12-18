import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import { formatFullDateTime, formatShortDateTime } from '@/lib/serverDate'
import {
  type AppNotification,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  NOTIFICATIONS_REFETCH_MS,
  notificationKeys,
  notificationLink,
  unreadNotificationCount,
} from './api'

export function NotificationsPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { data, isPending, error } = useQuery({
    queryKey: notificationKeys.list,
    queryFn: ({ signal }) => getNotifications(signal),
    refetchInterval: NOTIFICATIONS_REFETCH_MS,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: notificationKeys.list })
  const markOne = useMutation({ mutationFn: markNotificationAsRead, onSettled: invalidate })
  const markAll = useMutation({ mutationFn: markAllNotificationsAsRead, onSettled: invalidate })

  if (isPending) return <p className="text-muted-foreground">Yükleniyor…</p>
  if (error) return <ErrorAlert error={error} />

  const unread = unreadNotificationCount(data)

  function open(notification: AppNotification) {
    if (!notification.isRead) markOne.mutate(notification.id)
    const link = notificationLink(notification)
    if (link) void navigate(link)
  }

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Bildirimler</h1>
        {unread > 0 && (
          <Button
            variant="outline"
            size="sm"
            disabled={markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            {markAll.isPending ? 'İşaretleniyor…' : 'Tümünü okundu işaretle'}
          </Button>
        )}
      </div>
      <ErrorAlert error={markOne.error ?? markAll.error} />

      {data.length === 0 ? (
        <p className="text-muted-foreground">Henüz bildiriminiz yok.</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {data.map((notification) => (
            <li key={notification.id}>
              <NotificationItem
                notification={notification}
                hasLink={notificationLink(notification) !== null}
                busy={markOne.isPending && markOne.variables === notification.id}
                onOpen={() => open(notification)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

type NotificationItemProps = {
  notification: AppNotification
  hasLink: boolean
  busy: boolean
  onOpen: () => void
}

function NotificationItem({ notification, hasLink, busy, onOpen }: NotificationItemProps) {
  const unread = !notification.isRead
  const content = (
    <>
      <span
        className={unread ? 'mt-2 size-2 shrink-0 rounded-full bg-primary' : 'mt-2 size-2 shrink-0'}
        aria-hidden
      />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className={unread ? 'font-semibold' : 'font-medium'}>
            {unread && <span className="sr-only">Okunmamış: </span>}
            {notification.title}
          </span>
          <time
            dateTime={notification.createdAt}
            title={formatFullDateTime(notification.createdAt)}
            className="shrink-0 text-xs text-muted-foreground"
          >
            {formatShortDateTime(notification.createdAt)}
          </time>
        </span>
        {/* Düz metin: HTML yorumlanmaz. */}
        <span className="text-sm break-words text-muted-foreground">{notification.message}</span>
      </span>
    </>
  )

  // Gidilecek bir sayfa varsa satırın tamamı tıklanır; yoksa yalnızca okundu işaretlenebilir.
  if (hasLink) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
      >
        {content}
      </button>
    )
  }

  return (
    <div className="flex items-start gap-3 px-4 py-3">
      {content}
      {unread && (
        <Button variant="ghost" size="sm" disabled={busy} onClick={onOpen}>
          Okundu
        </Button>
      )}
    </div>
  )
}
