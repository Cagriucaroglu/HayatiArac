import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser, userKeys } from '../api'
import { ProfileForm } from '../components/ProfileForm'

const dateFormatter = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' })

export function ProfilePage() {
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const { data, isPending, error } = useQuery({
    queryKey: userKeys.me,
    queryFn: ({ signal }) => getCurrentUser(signal),
  })

  if (isPending) return <p className="text-muted-foreground">Yükleniyor…</p>
  if (error) return <ErrorAlert error={error} />

  const rows: [string, string | null][] = [
    ['Ad soyad', `${data.firstName} ${data.lastName}`],
    ['E-posta', data.email],
    ['Telefon', data.phoneNumber],
    ['Şehir', [data.city, data.district].filter(Boolean).join(' / ') || null],
    ['Hakkımda', data.bio],
    ['Üyelik tarihi', dateFormatter.format(new Date(data.createdAt))],
  ]

  return (
    <div className="mx-auto grid w-full max-w-lg gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>{editing ? 'Profili düzenle' : 'Profilim'}</CardTitle>
          {!editing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSaved(false)
                setEditing(true)
              }}
            >
              Düzenle
            </Button>
          )}
        </CardHeader>
        <CardContent className="grid gap-4">
          {saved && (
            <p role="status" className="text-sm text-muted-foreground">
              Profiliniz güncellendi.
            </p>
          )}
          {editing ? (
            <ProfileForm
              profile={data}
              onSaved={() => {
                setEditing(false)
                setSaved(true)
              }}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <dl className="grid gap-3 sm:grid-cols-[10rem_1fr]">
              {rows.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-sm break-words whitespace-pre-line">{value ?? '—'}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>

      <nav aria-label="Hesabım" className="flex gap-2">
        <Button variant="outline" asChild>
          <Link to="/ilanlarim">İlanlarım</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/favoriler">Favorilerim</Link>
        </Button>
      </nav>
    </div>
  )
}
