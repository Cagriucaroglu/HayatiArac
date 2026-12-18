import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authStore } from '@/lib/auth/authStore'
import { sendMessage, startConversation, totalUnread, type Conversation } from './api'
import { messageSchema } from './schemas'

const fetchMock = vi.fn<typeof fetch>()
const user = { userId: 'u1', userName: 'test', email: 'test@test.com', role: 'User' }

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockImplementation(
    async () =>
      new Response(JSON.stringify({ id: 'c1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  authStore.setSession({ user, accessToken: 'token', expiresAt: Date.now() + 15 * 60_000 })
})

afterEach(() => {
  vi.unstubAllGlobals()
  authStore.clear()
})

describe('sendMessage', () => {
  it('mesajı düz JSON string gövdesiyle POST eder', async () => {
    await sendMessage({ conversationId: 'abc', content: 'Merhaba "dünya"' })

    const [path, init] = fetchMock.mock.calls[0] ?? []
    expect(path).toBe('/api/conversations/abc/messages')
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe('"Merhaba \\"dünya\\""')
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
  })

  it("konuşma id'sini URL için kodlar", async () => {
    await sendMessage({ conversationId: '../x', content: 'a' })
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/conversations/..%2Fx/messages')
  })
})

describe('startConversation', () => {
  it("ilan ve satıcı bilgisini ilk mesajla gönderir, konuşma id'sini döner", async () => {
    const result = await startConversation({
      advertId: 'a1',
      advertTitle: 'Temiz Corolla',
      sellerId: 's1',
      sellerDisplayName: 'Ayşe',
      initialMessage: 'Hâlâ satılık mı?',
    })

    expect(result).toEqual({ id: 'c1' })
    const init = fetchMock.mock.calls[0]?.[1]
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/conversations')
    expect(JSON.parse(String(init?.body))).toMatchObject({ advertId: 'a1', sellerId: 's1' })
  })
})

describe('totalUnread', () => {
  it('tüm konuşmalardaki okunmamış mesajları toplar', () => {
    const conversations = [
      { unreadCount: 2 },
      { unreadCount: 0 },
      { unreadCount: 3 },
    ] as Conversation[]
    expect(totalUnread(conversations)).toBe(5)
    expect(totalUnread(undefined)).toBe(0)
  })
})

describe('messageSchema', () => {
  it('boş ya da yalnız boşluktan oluşan mesajı reddeder', () => {
    expect(messageSchema.safeParse({ content: '   ' }).success).toBe(false)
  })

  it('baştaki ve sondaki boşlukları kırpar', () => {
    expect(messageSchema.parse({ content: '  selam  ' }).content).toBe('selam')
  })

  it('2000 karakteri aşan mesajı reddeder', () => {
    expect(messageSchema.safeParse({ content: 'a'.repeat(2001) }).success).toBe(false)
    expect(messageSchema.safeParse({ content: 'a'.repeat(2000) }).success).toBe(true)
  })
})
