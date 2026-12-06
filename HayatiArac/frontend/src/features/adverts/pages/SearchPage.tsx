import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { ErrorAlert } from '@/components/ErrorAlert'
import { FavoriteButton } from '@/features/favorites/FavoriteButton'
import { numberFormatter } from '@/lib/enums'
import { advertKeys, flattenCategories, getCategories, searchAdverts } from '../api'
import { AdvertCard } from '../components/AdvertCard'
import { FilterPanel } from '../components/FilterPanel'
import { Pagination } from '../components/Pagination'
import { filtersFromParams, filtersToParams, PAGE_SIZE, type SearchFilters } from '../schemas'

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const paramsKey = searchParams.toString()
  // URL kullanıcı girdisidir; yalnızca doğrulanan filtreler API'ye gider.
  const { filters, page } = useMemo(() => filtersFromParams(new URLSearchParams(paramsKey)), [paramsKey])
  const request = { ...filters, pageNumber: page, pageSize: PAGE_SIZE }

  const categories = useQuery({
    queryKey: advertKeys.categories,
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 10 * 60_000,
  })
  const categoryOptions = useMemo(() => flattenCategories(categories.data ?? []), [categories.data])

  const results = useQuery({
    queryKey: advertKeys.search(request),
    queryFn: ({ signal }) => searchAdverts(request, signal),
    placeholderData: keepPreviousData,
  })

  function applyFilters(next: SearchFilters) {
    setSearchParams(filtersToParams(next))
  }

  function changePage(next: number) {
    setSearchParams(filtersToParams(filters, next))
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
      <aside>
        <FilterPanel key={paramsKey} filters={filters} categories={categoryOptions} onApply={applyFilters} />
      </aside>

      <section className="grid content-start gap-4" aria-busy={results.isFetching}>
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-2xl font-semibold">İlanlar</h1>
          {results.data && (
            <p className="text-sm text-muted-foreground">
              {numberFormatter.format(results.data.totalCount)} ilan
            </p>
          )}
        </div>

        {results.isPending && <p className="text-muted-foreground">Yükleniyor…</p>}
        {results.error && <ErrorAlert error={results.error} />}

        {results.data && results.data.items.length === 0 && (
          <p className="text-muted-foreground">Bu filtrelere uygun ilan bulunamadı.</p>
        )}

        {results.data && results.data.items.length > 0 && (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {results.data.items.map((advert) => (
                <li key={advert.id}>
                  <AdvertCard advert={advert} footer={<FavoriteButton advertId={advert.id} />} />
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={results.data.totalPages} onChange={changePage} />
          </>
        )}
      </section>
    </div>
  )
}
