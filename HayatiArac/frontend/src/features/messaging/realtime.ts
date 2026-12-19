import {
  type HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr'
import type { QueryClient } from '@tanstack/react-query'
import { messagingKeys } from './api'

// Backend: HayatiArac.Modules.Messaging.Infrastructure/Hubs/MessagingHub.cs
// Kimlik doğrulama: JWT, access_token sorgu parametresiyle gider (Program.cs → OnMessageReceived).
export const MESSAGING_HUB_URL = '/hubs/messaging'
export const RECEIVE_MESSAGE = 'ReceiveMessage'

// Backend: Consumers/MessageSentEventConsumer.cs → SendAsync("ReceiveMessage", ...)
export type ReceivedMessage = {
  conversationId: string
  senderId: string
  senderName: string
  content: string
  sentAt: string
}

// İlk bağlantı kurulamazsa bu aralıklarla yeniden denenir (son değer tekrar eder).
// withAutomaticReconnect yalnızca kurulduktan sonra kopan bağlantıyı yeniden kurar.
export const START_RETRY_DELAYS_MS = [2_000, 5_000, 10_000, 30_000]

export function createMessagingConnection(getAccessToken: () => Promise<string>): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(MESSAGING_HUB_URL, { accessTokenFactory: getAccessToken })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()
}

// Yeni mesaj gelince konuşma listesi ve açık konuşma sunucudan tazelenir.
// Mesaj içeriği önbelleğe doğrudan yazılmaz: okundu bilgisi ve sıralama sunucudan gelsin.
export function refreshConversations(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: messagingKeys.all })
}

// Bağlantıyı başlatır ve kopana kadar canlı tutar; dönen fonksiyon bağlantıyı kapatır.
export function connectMessaging(connection: HubConnection, queryClient: QueryClient): () => void {
  let stopped = false
  let attempt = 0
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  connection.on(RECEIVE_MESSAGE, () => void refreshConversations(queryClient))
  // Kopukken gelen mesajlar kaçmış olabilir.
  connection.onreconnected(() => void refreshConversations(queryClient))

  const start = async () => {
    try {
      await connection.start()
      if (attempt > 0) await refreshConversations(queryClient)
    } catch {
      if (stopped) return
      const delay = START_RETRY_DELAYS_MS[Math.min(attempt, START_RETRY_DELAYS_MS.length - 1)]
      attempt += 1
      retryTimer = setTimeout(() => void start(), delay)
    }
  }
  void start()

  return () => {
    stopped = true
    clearTimeout(retryTimer)
    connection.off(RECEIVE_MESSAGE)
    if (connection.state !== HubConnectionState.Disconnected) void connection.stop()
  }
}
