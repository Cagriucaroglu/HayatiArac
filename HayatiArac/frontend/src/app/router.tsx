import { createBrowserRouter } from 'react-router'
import { AdvertDetailPage } from '@/features/adverts/pages/AdvertDetailPage'
import { CreateAdvertPage } from '@/features/adverts/pages/CreateAdvertPage'
import { EditAdvertPage } from '@/features/adverts/pages/EditAdvertPage'
import { MyAdvertsPage } from '@/features/adverts/pages/MyAdvertsPage'
import { SearchPage } from '@/features/adverts/pages/SearchPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { ProfilePage } from '@/features/auth/pages/ProfilePage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { VerifyPage } from '@/features/auth/pages/VerifyPage'
import { FavoritesPage } from '@/features/favorites/FavoritesPage'
import { ConversationPage } from '@/features/messaging/pages/ConversationPage'
import { ConversationsPage } from '@/features/messaging/pages/ConversationsPage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProtectedRoute } from './ProtectedRoute'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: 'ilan/:id', element: <AdvertDetailPage /> },
      { path: 'giris', element: <LoginPage /> },
      { path: 'kayit', element: <RegisterPage /> },
      { path: 'dogrula', element: <VerifyPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'profil', element: <ProfilePage /> },
          { path: 'ilan-ver', element: <CreateAdvertPage /> },
          { path: 'ilan/:id/duzenle', element: <EditAdvertPage /> },
          { path: 'ilanlarim', element: <MyAdvertsPage /> },
          { path: 'favoriler', element: <FavoritesPage /> },
          { path: 'mesajlar', element: <ConversationsPage /> },
          { path: 'mesajlar/:id', element: <ConversationPage /> },
          { path: 'bildirimler', element: <NotificationsPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
