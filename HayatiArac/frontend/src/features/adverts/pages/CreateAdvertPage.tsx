import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ApiError } from '@/lib/api/errors'
import { advertKeys, createAdvert, flattenCategories, getCategories } from '../api'
import { AdvertForm } from '../components/AdvertForm'
import { toCreateRequest } from '../schemas'

export function CreateAdvertPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const categories = useQuery({
    queryKey: advertKeys.categories,
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 10 * 60_000,
  })
  const categoryOptions = useMemo(() => flattenCategories(categories.data ?? []), [categories.data])

  const mutation = useMutation({
    mutationFn: createAdvert,
    onSuccess: async ({ id }) => {
      await queryClient.invalidateQueries({ queryKey: advertKeys.all })
      void navigate(`/ilan/${id}`, { replace: true })
    },
  })

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>İlan ver</CardTitle>
        {/* İş kuralları (tek aktif ilan, bekleme süresi) backend'de uygulanır; hata mesajı formun üstünde gösterilir. */}
        <CardDescription>Aynı anda yalnızca bir aktif ilanınız olabilir. İlanlar 30 gün yayında kalır.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {categories.error && <ErrorAlert error={categories.error} />}
        {mutation.error instanceof ApiError && mutation.error.code === 'Advert.AlreadyActive' && (
          <Link to="/ilanlarim" className="text-sm underline underline-offset-4">
            Mevcut ilanınızı İlanlarım sayfasından yönetebilirsiniz.
          </Link>
        )}
        <AdvertForm
          mode="create"
          defaultValues={{
            title: '',
            description: '',
            currency: 'TRY',
            city: '',
            district: '',
            condition: 'Used',
            categoryId: '',
            brand: '',
            model: '',
            fuelType: 'Gasoline',
            transmissionType: 'Manual',
            hasHeavyDamageRecord: false,
            showPhoneNumber: false,
            imageUrlsText: '',
          }}
          categories={categoryOptions}
          submitLabel="İlanı yayınla"
          pendingLabel="Yayınlanıyor…"
          isPending={mutation.isPending}
          error={mutation.error}
          onSubmit={(values) => mutation.mutate(toCreateRequest(values))}
        />
      </CardContent>
    </Card>
  )
}
