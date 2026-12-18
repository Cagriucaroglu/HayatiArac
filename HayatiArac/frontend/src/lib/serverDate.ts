// Backend tarihleri UTC'dir, ancak EF Core veritabanından okunan DateTime'ı "Kind=Unspecified"
// döndürdüğü için JSON'da sonda "Z" olmadan gelebilir. JS bunu yerel saat sanar ve saati kaydırır.
// Saat dilimi belirtilmemişse UTC kabul edilir.
const HAS_TIME_ZONE = /(Z|[+-]\d{2}:?\d{2})$/i

export function parseServerDate(value: string): Date {
  return new Date(HAS_TIME_ZONE.test(value) ? value : `${value}Z`)
}

const timeFormatter = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' })
const shortDateFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })
const fullDateTimeFormatter = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'long',
  timeStyle: 'short',
})

// Liste ve mesaj balonlarında kısa gösterim: bugünse saat, değilse gün ve ay.
export function formatShortDateTime(value: string, now: Date = new Date()): string {
  const date = parseServerDate(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toDateString() === now.toDateString()
    ? timeFormatter.format(date)
    : shortDateFormatter.format(date)
}

// title/tooltip için tam tarih ve saat.
export function formatFullDateTime(value: string): string {
  const date = parseServerDate(value)
  return Number.isNaN(date.getTime()) ? '' : fullDateTimeFormatter.format(date)
}
