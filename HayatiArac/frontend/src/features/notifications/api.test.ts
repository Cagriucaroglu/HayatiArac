import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authStore } from '@/lib/auth/authStore'
import {
  type AppNotification,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  notificationLink,
  unreadNotificationCount,
} from './api'

const fetchMock = vi.fn<typeof fetch>()
const user = { userId: 'u1', userName: 'test', email: 'test@test.com', role: 'User' }
const GUID = '3f2504e0-4f89-11d3-9a0c-0305e82c3301'

function notification(overrides: Partial<AppNotification>): AppNotification {
  return {
    id: 'n1',
    title: 'Başlık',
    message: 'Mesaj',
    type: 'NewMessage',
    isRead: false,
    relatedEntityId: GUID,
    createdAt: '2026-12-18T09:00:00',
    ...overrides,
  }
}

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockImplementation(async () => new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', fetchMock)
  authStore.setSession({ user, accessToken: 'token', expiresAt: Date.now() + 15 * 60_000 })
})

afterEach(() => {
  vi.unstubAllGlobals()
  authStore.clear()
})

describe('okundu işaretleme', () => {
  it('tek bildirimi PATCH ile işaretler', async () => {
    await markNotificationAsRead('n1')
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/notifications/n1/read')
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('PATCH')
  })

  it('tümünü PATCH ile işaretler', async () => {
    await markAllNotificationsAsRead()
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/notifications/read-all')
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('PATCH')
  })
})

describe('unreadNotificationCount', () => {
  it('yalnızca okunmamışları sayar', () => {
    const list = [notification({}), notification({ isRead: true }), notification({})]
    expect(unreadNotificationCount(list)).toBe(2)
    expect(unreadNotificationCount(undefined)).toBe(0)
  })
})

describe('notificationLink', () => {
  it('yeni mesaj bildirimi konuşmaya gider', () => {
    expect(notificationLink(notification({ type: 'NewMessage' }))).toBe(`/mesajlar/${GUID}`)
  })

  it('süresi dolan ilan bildirimi İlanlarım sayfasına gider', () => {
    expect(notificationLink(notification({ type: 'AdvertExpired' }))).toBe('/ilanlarim')
  })

  it('favoriye eklenme bildirimi ilana gider', () => {
    expect(notificationLink(notification({ type: 'AdvertFavorited' }))).toBe(`/ilan/${GUID}`)
  })

  it('ilgili kayıt yoksa, geçersizse ya da tür bilinmiyorsa bağlantı vermez', () => {
    expect(notificationLink(notification({ relatedEntityId: null }))).toBeNull()
    expect(notificationLink(notification({ relatedEntityId: '../../x' }))).toBeNull()
    expect(notificationLink(notification({ type: 'Unknown' }))).toBeNull()
  })
})
