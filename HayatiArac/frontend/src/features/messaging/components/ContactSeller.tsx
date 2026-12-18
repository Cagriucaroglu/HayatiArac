import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import type { Advert } from '@/features/adverts/types'
import { useAuth } from '@/lib/auth/useAuth'
import { messagingKeys, startConversation } from '../api'
import { MessageForm } from './MessageForm'

// İlan detayında satıcıya ilk mesajı gönderir ve konuşma sayfasına geçer.
export function ContactSeller({ advert }: { advert: Advert }) {
  const { status } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const mutation = useMutation({
    mutationFn: (initialMessage: string) =>
      startConversation({
        advertId: advert.id,
        advertTitle: advert.title,
        sellerId: advert.ownerUserId,
        sellerDisplayName: advert.ownerDisplayName,
        initialMessage,
      }),
    onSuccess: async ({ id }) => {
      await queryClient.invalidateQueries({ queryKey: messagingKeys.all })
      void navigate(`/mesajlar/${id}`)
    },
  })

  if (status === 'loading') return null

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (status !== 'authenticated') {
            const redirect = encodeURIComponent(`${location.pathname}${location.search}`)
            void navigate(`/giris?redirect=${redirect}`)
            return
          }
          setOpen(true)
        }}
      >
        <MessageCircle aria-hidden />
        Satıcıya mesaj gönder
      </Button>
    )
  }

  return (
    <div className="grid gap-2">
      <ErrorAlert error={mutation.error} />
      <MessageForm
        id="contact-seller-message"
        label="Satıcıya mesajınız"
        placeholder="Merhaba, araç hâlâ satılık mı?"
        pending={mutation.isPending}
        onSend={(content) => mutation.mutateAsync(content)}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={mutation.isPending}
        onClick={() => setOpen(false)}
      >
        Vazgeç
      </Button>
    </div>
  )
}
