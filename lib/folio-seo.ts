import type { Metadata } from 'next'

export const folioMarketingUrl = 'https://saswares.com/products/folio/'

export const folioOrigin = 'https://app.saswares.com'

export function visitorOrigin(origin: string) {
  return origin === 'https://app.folio.awaisnazir.tech' ? folioOrigin : origin
}

export const publicPaths = {
  home: '/',
  guides: '/guides',
  pdfGuide: '/guides/pdf-to-website-chatbot',
  admissionsGuide: '/guides/admissions-faq-chatbot',
  widgetInstall: '/help/install-widget',
  privacy: '/privacy',
  terms: '/terms',
} as const

export type FolioPublicPath = (typeof publicPaths)[keyof typeof publicPaths]

export const privatePageRobots = { index: false, follow: false } as const

const shareImage = {
  url: '/folio-og.webp',
  width: 1200,
  height: 630,
  alt: 'Folio, a chatbot for your business documents',
}

export function folioUrl(path: FolioPublicPath) {
  return path === "/" ? folioMarketingUrl : new URL(path, folioOrigin).href
}

export function folioPageMetadata({
  path, title, description, type = 'website',
}: {
  path: FolioPublicPath
  title: string
  description: string
  type?: 'website' | 'article'
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: folioUrl(path) },
    openGraph: {
      type,
      siteName: 'Folio',
      url: folioUrl(path),
      title,
      description,
      images: [shareImage],
    },
    twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
  }
}
