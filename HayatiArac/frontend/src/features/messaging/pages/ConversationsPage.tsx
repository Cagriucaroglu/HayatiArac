import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { formatFullDateTime, formatShortDateTime } from '@/lib/serverDate'
import { CONVERSATIONS_REFETCH_MS, getConversations, messagingKeys } from '../api'

export function ConversationsPage() {
  const { data, isPending, error } = useQuery({
    queryKey: messagingKeys.list,
    queryFn: ({ signal }) => getConversations(signal),
    refetchInterval: CONVERSATIONS_REFETCH_MS,
  })

  if (isPending) return <p className="text-muted-foreground">Yükleniyor…</p>
  if (error) return <ErrorAlert error={error} />

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <h1 className="text-2xl font-semibold">Mesajlar</h1>

      {data.length === 0 ? (
        <p className="text-muted-foreground">
          Henüz mesajınız yok. Bir ilanın sayfasından satıcıya mesaj gönderebilirsiniz.{' '}
          <Link to="/" className="text-foreground underline underline-offset-4">
            İlanlara göz atın
          </Link>
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {data.map((conversation) => {
            const unread = conversation.unreadCount > 0
            return (
              <li key={conversation.id}>
                <Link
                  to={`/mesajlar/${conversation.id}`}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                >
                  <div className="grid min-w-0 flex-1 gap-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className={unread ? 'truncate font-semibold' : 'truncate font-medium'}>
                        {conversation.otherParticipantName}
                      </span>
                      <time
                        dateTime={conversation.lastMessageAt}
                        title={formatFullDateTime(conversation.lastMessageAt)}
                        className="shrink-0 text-xs text-muted-foreground"
                      >
                        {formatShortDateTime(conversation.lastMessageAt)}
                      </time>
                    </div>
                    <span className="truncate text-sm text-muted-foreground">
                      {conversation.advertTitle}
                    </span>
                    <span
                      className={
                        unread
                          ? 'truncate text-sm text-foreground'
                          : 'truncate text-sm text-muted-foreground'
                      }
                    >
                      {conversation.lastMessageContent ?? ''}
                    </span>
                  </div>
                  {unread && (
                    <span
                      className="mt-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground"
                      aria-label={`${conversation.unreadCount} okunmamış mesaj`}
                    >
                      {conversation.unreadCount}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
