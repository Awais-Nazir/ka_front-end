import { FolioHome } from '@/components/marketing/folio-home'
import { JsonLd } from '@/components/marketing/json-ld'
import { folioDescription, folioTitle } from '@/lib/folio-brand'
import { folioPageMetadata, folioUrl, publicPaths } from '@/lib/folio-seo'
import './home.css'

export const metadata = folioPageMetadata({
  path: publicPaths.home,
  title: folioTitle,
  description: folioDescription,
})

export default function Home() {
  return <>
    <JsonLd data={{
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Folio',
      url: folioUrl(publicPaths.home),
    }} />
    <FolioHome />
  </>
}
