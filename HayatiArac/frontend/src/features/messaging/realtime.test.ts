import { HubConnectionState } from '@microsoft/signalr'
import { QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { messagingKeys } from './api'
import { connectMessaging, RECEIVE_MESSAGE, START_RETRY_DELAYS_MS } from './realtime'

// SignalR bağlantısının yalnızca kullandığımız kısmını taklit eder.
function fakeConnection() {
  const handlers = new Map<string, (...args: unknown[]) => void>()
  let reconnected: (() => void) | undefined
  const connection = {
    state: HubConnectionState.Disconnected as HubConnectionState,
    on: vi.fn((name: string, handler: (...args: unknown[]) => void) => handlers.set(name, handler)),
    off: vi.fn((name: string) => handlers.delete(name)),
    onreconnected: vi.fn((handler: () => void) => {
      reconnected = handler
    }),
    start: vi.fn(async () => {
      connection.state = HubConnectionState.Connected
    }),
    stop: vi.fn(async () => {
      connection.state = HubConnectionState.Disconnected
    }),
  }
  return {
    connection,
    emit: (name: string, payload: unknown) => handlers.get(name)?.(payload),
    reconnect: () => reconnected?.(),
    hasHandler: (name: string) => handlers.has(name),
  }
}

type Fake = ReturnType<typeof fakeConnection>
const asHub = (fake: Fake) => fake.connection as unknown as Parameters<typeof connectMessaging>[0]

let queryClient: QueryClient

beforeEach(() => {
  queryClient = new QueryClient()
  vi.spyOn(queryClient, 'invalidateQueries')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('connectMessaging', () => {
  it('bağlantıyı başlatır ve yeni mesajda konuşmaları tazeler', async () => {
    const fake = fakeConnection()
    connectMessaging(asHub(fake), queryClient)
    await vi.waitFor(() => expect(fake.connection.start).toHaveBeenCalledTimes(1))

    fake.emit(RECEIVE_MESSAGE, { conversationId: 'c1', content: 'selam' })

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: messagingKeys.all })
  })

  it('kopan bağlantı yeniden kurulunca kaçan mesajlar için konuşmaları tazeler', async () => {
    const fake = fakeConnection()
    connectMessaging(asHub(fake), queryClient)

    fake.reconnect()

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: messagingKeys.all })
  })

  it('ilk bağlantı kurulamazsa bekleyip yeniden dener', async () => {
    vi.useFakeTimers()
    const fake = fakeConnection()
    fake.connection.start.mockRejectedValueOnce(new Error('ağ hatası'))

    connectMessaging(asHub(fake), queryClient)
    await vi.advanceTimersByTimeAsync(0)
    expect(fake.connection.start).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(START_RETRY_DELAYS_MS[0] ?? 0)
    expect(fake.connection.start).toHaveBeenCalledTimes(2)
    // Kopukken gelmiş olabilecek mesajlar için bir kez tazelenir.
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: messagingKeys.all })
  })

  it('kapatılınca bağlantıyı durdurur ve yeniden denemez', async () => {
    vi.useFakeTimers()
    const fake = fakeConnection()
    fake.connection.start.mockRejectedValueOnce(new Error('ağ hatası'))

    const disconnect = connectMessaging(asHub(fake), queryClient)
    await vi.advanceTimersByTimeAsync(0)
    disconnect()
    await vi.advanceTimersByTimeAsync(60_000)

    expect(fake.connection.start).toHaveBeenCalledTimes(1)
    expect(fake.hasHandler(RECEIVE_MESSAGE)).toBe(false)
  })

  it('açık bağlantıyı kapatırken stop çağırır', async () => {
    const fake = fakeConnection()
    const disconnect = connectMessaging(asHub(fake), queryClient)
    await vi.waitFor(() => expect(fake.connection.state).toBe(HubConnectionState.Connected))

    disconnect()

    expect(fake.connection.stop).toHaveBeenCalledTimes(1)
  })
})
