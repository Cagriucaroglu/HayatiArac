import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { CONVERSATIONS_REFETCH_MS, getConversations, messagingKeys, totalUnread } from '../api'

// Başlıktaki "Mesajlar" bağlantısı; okunmamış mesaj varsa sayısını gösterir.
export function MessagesNavLink() {
  const { data } = useQuery({
    queryKey: messagingKeys.list,
    queryFn: ({ signal }) => getConversations(signal),
    refetchInterval: CONVERSATIONS_REFETCH_MS,
  })
  const unread = totalUnread(data)

  return (
    <Button variant="ghost" asChild>
      <Link to="/mesajlar">
        Mesajlar
        {unread > 0 && (
          <span
            className="rounded-full bg-primary px-1.5 py-0.5 text-xs leading-none font-medium text-primary-foreground"
            aria-label={`${unread} okunmamış mesaj`}
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </Link>
    </Button>
  )
}
