import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { Button } from '@/components/ui/button'
import { ADVERT_STATUSES, dateFormatter, enumLabel, numberFormatter } from '@/lib/enums'
import { cn } from '@/lib/utils'
import { advertKeys, getMyAdverts } from '../api'
import { AdvertCard } from '../components/AdvertCard'
import { Pagination } from '../components/Pagination'
import type { Advert } from '../types'
import { useAdvertOwnerActions } from '../useAdvertOwnerActions'

// URL kullanıcı girdisidir; geçersiz sayfa numarası 1 kabul edilir.
function pageFromParams(params: URLSearchParams) {
  const page = Number(params.get('page'))
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function MyAdvertsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = pageFromParams(searchParams)

  const { data, isPending, isFetching, error } = useQuery({
    queryKey: advertKeys.mine(page),
    queryFn: ({ signal }) => getMyAdverts(page, signal),
    placeholderData: keepPreviousData,
  })
  const actions = useAdvertOwnerActions()

  function changePage(next: number) {
    setSearchParams(next > 1 ? { page: String(next) } : {})
    window.scrollTo({ top: 0 })
  }

  return (
    <section className="grid content-start gap-4" aria-busy={isFetching}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold">İlanlarım</h1>
        {data && data.totalCount > 0 && (
          <p className="text-sm text-muted-foreground">
            {numberFormatter.format(data.totalCount)} ilan
          </p>
        )}
      </div>

      <ErrorAlert error={actions.remove.error ?? actions.deactivate.error} />

      {isPending && <p className="text-muted-foreground">Yükleniyor…</p>}
      {error && <ErrorAlert error={error} />}

      {data && data.items.length === 0 && (
        <p className="text-muted-foreground">
          Henüz ilanınız yok.{' '}
          <Link to="/ilan-ver" className="text-foreground underline underline-offset-4">
            İlan verin
          </Link>
        </p>
      )}

      {data && data.items.length > 0 && (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {data.items.map((advert) => (
              <li key={advert.id}>
                <AdvertCard
                  advert={advert}
                  footer={<MyAdvertFooter advert={advert} actions={actions} />}
                />
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.totalPages} onChange={changePage} />
        </>
      )}
    </section>
  )
}

function MyAdvertFooter({
  advert,
  actions,
}: {
  advert: Advert
  actions: ReturnType<typeof useAdvertOwnerActions>
}) {
  const isActive = advert.status === 'Active'
  const deleting = actions.remove.isPending && actions.remove.variables === advert.id
  const deactivating = actions.deactivate.isPending && actions.deactivate.variables === advert.id

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span
          className={cn(
            'rounded-md px-2 py-0.5',
            isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
          )}
        >
          {enumLabel(ADVERT_STATUSES, advert.status)}
        </span>
        {isActive && (
          <span className="text-muted-foreground">
            {dateFormatter.format(new Date(advert.expiresAt))} tarihine kadar
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/ilan/${advert.id}/duzenle`}>Düzenle</Link>
        </Button>
        {isActive && (
          <Button
            variant="outline"
            size="sm"
            disabled={deactivating || deleting}
            onClick={() => actions.confirmDeactivate(advert.id)}
          >
            {deactivating ? 'Kaldırılıyor…' : 'Yayından kaldır'}
          </Button>
        )}
        <Button
          variant="destructive"
          size="sm"
          disabled={deleting || deactivating}
          onClick={() => actions.confirmDelete(advert.id)}
        >
          {deleting ? 'Siliniyor…' : 'Sil'}
        </Button>
      </div>
    </div>
  )
}
