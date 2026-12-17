// İlk boyamadan önce temayı uygular; böylece koyu temada sayfa beyaz yanıp sönmez.
// CSP "script-src 'self'" satır içi betiğe izin vermediği için ayrı dosyadır.
// Anahtar ve mantık src/lib/theme/themeStore.ts ile aynı kalmalıdır.
;(function () {
  var preference = 'system'
  try {
    var stored = window.localStorage.getItem('hayatiarac-theme')
    if (stored === 'light' || stored === 'dark' || stored === 'system') preference = stored
  } catch {
    // Depolama kapalıysa sisteme uyulur.
  }
  var dark =
    preference === 'dark' ||
    (preference === 'system' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  var root = document.documentElement
  if (dark) root.classList.add('dark')
  root.style.colorScheme = dark ? 'dark' : 'light'
})()
