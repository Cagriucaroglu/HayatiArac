import { useMutation } from '@tanstack/react-query'
import { Link, Outlet, useNavigate } from 'react-router'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { logout } from '@/features/auth/api'
import { MessagesNavLink } from '@/features/messaging/components/MessagesNavLink'
import { MessagingRealtime } from '@/features/messaging/components/MessagingRealtime'
import { NotificationsNavLink } from '@/features/notifications/NotificationsNavLink'
import { useAuth } from '@/lib/auth/useAuth'

export function AppLayout() {
  const auth = useAuth()
  const navigate = useNavigate()
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => navigate('/', { replace: true }),
  })

  return (
    <div className="flex min-h-screen flex-col">
      {auth.status === 'authenticated' && <MessagingRealtime userId={auth.session.user.userId} />}
      <header className="border-b">
        <div className="flex h-14 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="font-semibold">
            HayatiAraç
          </Link>

          <nav className="flex items-center gap-2">
            {auth.status === 'authenticated' && (
              <>
                <span className="hidden text-sm text-muted-foreground sm:inline">
                  {auth.session.user.userName}
                </span>
                <Button asChild>
                  <Link to="/ilan-ver">İlan ver</Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/ilanlarim">İlanlarım</Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/favoriler">Favoriler</Link>
                </Button>
                <MessagesNavLink />
                <NotificationsNavLink />
                <Button variant="ghost" asChild>
                  <Link to="/profil">Profil</Link>
                </Button>
                <Button
                  variant="outline"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  Çıkış
                </Button>
              </>
            )}
            {auth.status === 'anonymous' && (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/giris">Giriş</Link>
                </Button>
                <Button asChild>
                  <Link to="/kayit">Kayıt ol</Link>
                </Button>
              </>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="w-full flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
