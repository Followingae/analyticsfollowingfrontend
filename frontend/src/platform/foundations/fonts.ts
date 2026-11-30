import localFont from 'next/font/local'
/* Local, under our own family names. next/font/google names its face plainly "Inter", the root layout's name, and the later face wins on every page visited afterwards. */
const followingSans = localFont({ src: './fonts/inter-opsz-latin.woff2', weight: '100 900', display: 'swap', preload: true, adjustFontFallback: 'Arial', variable: '--fp-font-inter' })
const followingArabic = localFont({
  src: [{ path: './fonts/plex-arabic-400.woff2', weight: '400' }, { path: './fonts/plex-arabic-500.woff2', weight: '500' }, { path: './fonts/plex-arabic-600.woff2', weight: '600' }],
  display: 'swap', preload: false, adjustFontFallback: false, variable: '--fp-font-plex',
  declarations: [{ prop: 'size-adjust', value: '108%' }, { prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC' }],
})
export const FONTS = `${followingSans.variable} ${followingArabic.variable}`
