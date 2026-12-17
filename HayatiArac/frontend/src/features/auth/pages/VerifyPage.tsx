import { CircleCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { OtpVerifyForm } from '../components/OtpVerifyForm'
import { clearPendingVerification, readPendingVerification } from '../pendingVerification'
import type { OtpChannel } from '../types'

export function VerifyPage() {
  const [pending] = useState(readPendingVerification)
  const [verified, setVerified] = useState<Record<OtpChannel, boolean>>(() => ({
    email: pending?.emailVerified ?? false,
    phone: pending?.phoneVerified ?? false,
  }))
  const allVerified = verified.email && verified.phone

  useEffect(() => {
    if (allVerified) clearPendingVerification()
  }, [allVerified])

  if (!pending) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <CardTitle>Doğrulama bilgisi bulunamadı</CardTitle>
          <CardDescription>
            Doğrulamayı yarım bıraktıysanız e-posta ve şifrenizle giriş yapın; sizi kaldığınız yere
            yönlendireceğiz. Henüz hesabınız yoksa kayıt olabilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button asChild>
            <Link to="/giris">Giriş yap</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/kayit">Kayıt ol</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const markVerified = (channel: OtpChannel) => () =>
    setVerified((current) => ({ ...current, [channel]: true }))

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Hesabınızı doğrulayın</CardTitle>
        <CardDescription>
          {pending.codesJustSent
            ? `${pending.email} adresine ve telefonunuza gönderilen 6 haneli kodları girin.`
            : 'Hesabınızın doğrulaması tamamlanmamış. Önceki kodların süresi dolmuş olabilir; "Kodu tekrar gönder" ile yeni kod isteyebilirsiniz.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {verified.email ? (
          <VerifiedNote text="E-posta adresiniz doğrulandı." />
        ) : (
          <OtpVerifyForm
            channel="email"
            userId={pending.userId}
            label={`E-posta doğrulama kodu (${pending.email})`}
            codeJustSent={pending.codesJustSent}
            onVerified={markVerified('email')}
          />
        )}

        {verified.phone ? (
          <VerifiedNote text="Telefon numaranız doğrulandı." />
        ) : (
          <OtpVerifyForm
            channel="phone"
            userId={pending.userId}
            label="SMS doğrulama kodu"
            codeJustSent={pending.codesJustSent}
            onVerified={markVerified('phone')}
          />
        )}

        {allVerified && (
          <Button asChild>
            <Link to="/giris">Giriş yap</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

function VerifiedNote({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 text-sm" role="status">
      <CircleCheck className="size-4 text-green-600 dark:text-green-500" aria-hidden="true" />
      {text}
    </p>
  )
}
