import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { isGuid } from '@/features/adverts/schemas'
import { ApiError } from '@/lib/api/errors'
import { useAuth } from '@/lib/auth/useAuth'
import { formatFullDateTime, formatShortDateTime } from '@/lib/serverDate'
import {
  getConversations,
  getMessages,
  MESSAGES_REFETCH_MS,
  messagingKeys,
  sendMessage,
  type Message,
} from '../api'
import { MessageForm } from '../components/MessageForm'

export function ConversationPage() {
  const { id = '' } = useParams()
  const validId = isGuid(id)
  const auth = useAuth()
  const queryClient = useQueryClient()
  const myUserId = auth.status === 'authenticated' ? auth.session.user.userId.toLowerCase() : ''

  // Karşı tarafın adı ve ilan başlığı konuşma listesinden okunur (ayrı bir detay endpoint'i yok).
  const conversations = useQuery({
    queryKey: messagingKeys.list,
    queryFn: ({ signal }) => getConversations(signal),
  })
  const conversation = conversations.data?.find(
    (item) => item.id.toLowerCase() === id.toLowerCase(),
  )

  const messages = useQuery({
    queryKey: messagingKeys.messages(id),
    queryFn: ({ signal }) => getMessages(id, signal),
    enabled: validId,
    refetchInterval: MESSAGES_REFETCH_MS,
  })

  const send = useMutation({
    mutationFn: (content: string) => sendMessage({ conversationId: id, content }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: messagingKeys.all }),
  })

  // Mesajlar her okunduğunda backend onları okundu işaretler; listedeki sayaç da tazelenir.
  const lastMessageId = messages.data?.at(-1)?.id
  useEffect(() => {
    if (lastMessageId) void queryClient.invalidateQueries({ queryKey: messagingKeys.list })
  }, [lastMessageId, queryClient])

  const notFound =
    !validId ||
    (messages.error instanceof ApiError &&
      (messages.error.status === 404 || messages.error.status === 403))
  if (notFound) return <ConversationNotFound />

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <header className="flex items-start gap-3">
        <Link
          to="/mesajlar"
          className="mt-1 text-muted-foreground hover:text-foreground"
          aria-label="Mesajlara dön"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <div className="grid min-w-0 gap-0.5">
          <h1 className="truncate text-xl font-semibold">
            {conversation?.otherParticipantName ?? 'Konuşma'}
          </h1>
          {conversation && (
            <Link
              to={`/ilan/${conversation.advertId}`}
              className="truncate text-sm text-muted-foreground underline underline-offset-4"
            >
              {conversation.advertTitle}
            </Link>
          )}
        </div>
      </header>

      {messages.isPending ? (
        <p className="text-muted-foreground">Yükleniyor…</p>
      ) : messages.error ? (
        <ErrorAlert error={messages.error} />
      ) : (
        <MessageList messages={messages.data} myUserId={myUserId} />
      )}

      <ErrorAlert error={send.error} />
      <MessageForm
        id="conversation-message"
        label="Mesajınız"
        placeholder="Mesaj yazın…"
        pending={send.isPending}
        onSend={(content) => send.mutateAsync(content)}
      />
    </section>
  )
}

function MessageList({ messages, myUserId }: { messages: Message[]; myUserId: string }) {
  const endRef = useRef<HTMLDivElement>(null)
  const lastId = messages.at(-1)?.id

  // Yeni mesaj gelince en alta kaydır.
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' })
  }, [lastId])

  if (messages.length === 0) {
    return <p className="text-muted-foreground">Bu konuşmada henüz mesaj yok.</p>
  }

  return (
    <div className="max-h-[60vh] overflow-y-auto rounded-xl border p-3" aria-live="polite">
      <ol className="grid gap-2">
        {messages.map((message) => {
          const mine = message.senderId.toLowerCase() === myUserId
          return (
            <li key={message.id} className={mine ? 'flex justify-end' : 'flex justify-start'}>
              <div
                className={
                  mine
                    ? 'max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground'
                    : 'max-w-[80%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2'
                }
              >
                <span className="sr-only">{mine ? 'Siz: ' : 'Karşı taraf: '}</span>
                {/* Düz metin: HTML yorumlanmaz, satır sonları korunur. */}
                <p className="whitespace-pre-line break-words">{message.content}</p>
                <time
                  dateTime={message.sentAt}
                  title={formatFullDateTime(message.sentAt)}
                  className={
                    mine
                      ? 'mt-1 block text-right text-xs text-primary-foreground/70'
                      : 'mt-1 block text-right text-xs text-muted-foreground'
                  }
                >
                  {formatShortDateTime(message.sentAt)}
                  {mine && (message.isRead ? ' · Okundu' : '')}
                </time>
              </div>
            </li>
          )
        })}
      </ol>
      <div ref={endRef} />
    </div>
  )
}

function ConversationNotFound() {
  return (
    <section className="grid gap-2">
      <h1 className="text-2xl font-semibold">Konuşma bulunamadı</h1>
      <p className="text-muted-foreground">Bu konuşma yok ya da size ait değil.</p>
      <Link to="/mesajlar" className="underline underline-offset-4">
        Mesajlara dön
      </Link>
    </section>
  )
}
