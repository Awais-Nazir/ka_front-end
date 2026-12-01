import type { MetadataRoute } from 'next'
import { folioUrl, publicPaths } from '@/lib/folio-seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(publicPaths).map(path => ({ url: folioUrl(path) }))
}
