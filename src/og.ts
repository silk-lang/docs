import { type DocPage, pageKey } from './docs/catalog'

// Open Graph images. scripts/og-images.ts renders one 1200x630 PNG per page at
// build time, and src/entry.server.ts points each page's og:image at it.

export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630

export const SITE_NAME = 'Silk'
export const SITE_DESCRIPTION =
  'Silk is a systems language with checked borrows, lazy effects, direct C imports and incremental builds.'

export type OgCard = Readonly<{
  path: string
  label: string
  title: string
  footer: string
}>

const TAGLINE = 'Systems programming with Silk'

export const homeCard: OgCard = {
  path: '/og/home.png',
  label: '',
  title: TAGLINE,
  footer: 'Linux x86-64 · Apple Silicon macOS',
}

export const docsCard: OgCard = {
  path: '/og/docs.png',
  label: 'Docs',
  title: 'Learn Silk',
  footer: TAGLINE,
}

export const releasesCard: OgCard = {
  path: '/og/releases.png',
  label: 'Releases',
  title: 'Download Silk',
  footer: TAGLINE,
}

export const playgroundCard: OgCard = {
  path: '/og/playground.png',
  label: 'Playground',
  title: 'Legacy Silk playground',
  footer: TAGLINE,
}

export const pageCard = (page: DocPage, groupTitle: string): OgCard => ({
  path: `/og/docs/${pageKey(page)}.png`,
  label: groupTitle,
  title: page.title,
  footer: TAGLINE,
})
