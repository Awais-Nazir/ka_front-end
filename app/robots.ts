import type { MetadataRoute } from 'next'
import { folioOrigin } from '@/lib/folio-seo'

export default function robots(): MetadataRoute.Robots {
  // Crawlers must be able to read noindex on account and visitor routes.
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: 'OAI-SearchBot', allow: '/' },
    ],
    sitemap: new URL('/sitemap.xml', folioOrigin).href,
  }
}
