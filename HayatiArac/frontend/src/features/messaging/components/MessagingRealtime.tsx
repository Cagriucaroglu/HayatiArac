import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getFreshAccessToken } from '@/lib/api/client'
import { connectMessaging, createMessagingConnection } from '../realtime'

// Oturum açıkken mesajlaşma hub'ına tek bir bağlantı tutar; kullanıcı değişince ya da
// çıkış yapılınca bağlantı kapanır. Ekrana bir şey çizmez.
export function MessagingRealtime({ userId }: { userId: string }) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const connection = createMessagingConnection(getFreshAccessToken)
    return connectMessaging(connection, queryClient)
  }, [userId, queryClient])

  return null
}
