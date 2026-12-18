import { apiRequest } from '@/lib/api/client'

// Backend: HayatiArac.Modules.Messaging.Application/DTOs/ConversationDto.cs
export type Conversation = {
  id: string
  advertId: string
  advertTitle: string
  otherParticipantId: string
  otherParticipantName: string
  lastMessageContent: string | null
  lastMessageAt: string
  unreadCount: number
}

// Backend: DTOs/MessageDto.cs
export type Message = {
  id: string
  senderId: string
  content: string
  isRead: boolean
  sentAt: string
}

// Backend: DTOs/StartConversationDto.cs
export type StartConversationRequest = {
  advertId: string
  advertTitle: string
  sellerId: string
  sellerDisplayName: string
  initialMessage: string
}

// Yeni mesajlar için SignalR (/hubs/messaging) yerine şimdilik düzenli aralıkla yeniden sorgulanır.
export const CONVERSATIONS_REFETCH_MS = 15_000
export const MESSAGES_REFETCH_MS = 5_000

export const messagingKeys = {
  all: ['conversations'] as const,
  list: ['conversations', 'list'] as const,
  messages: (conversationId: string) => ['conversations', conversationId, 'messages'] as const,
}

export function getConversations(signal?: AbortSignal) {
  return apiRequest<Conversation[]>('/api/conversations', { signal })
}

// Not: Backend bu isteği yanıtlarken karşı taraftan gelen mesajları okundu olarak işaretler.
export function getMessages(conversationId: string, signal?: AbortSignal) {
  return apiRequest<Message[]>(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
    { signal },
  )
}

// Backend gövdeyi düz bir JSON string olarak bekler ([FromBody] string content).
export function sendMessage({
  conversationId,
  content,
}: {
  conversationId: string
  content: string
}) {
  return apiRequest<{ id: string }>(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
    { method: 'POST', body: content },
  )
}

// Aynı ilan için konuşma zaten varsa backend mevcut konuşmaya mesajı ekler ve onun id'sini döner.
export function startConversation(request: StartConversationRequest) {
  return apiRequest<{ id: string }>('/api/conversations', { method: 'POST', body: request })
}

export function totalUnread(conversations: Conversation[] | undefined): number {
  return conversations?.reduce((sum, conversation) => sum + conversation.unreadCount, 0) ?? 0
}
