import type { Metadata } from 'next'
import { FolioHome } from '@/components/marketing/folio-home'
import { JsonLd } from '@/components/marketing/json-ld'
import { folioDescription, folioTitle } from '@/lib/folio-brand'
import { folioPageMetadata, folioUrl, publicPaths } from '@/lib/folio-seo'
import './home.css'

export const metadata: Metadata = {
  ...folioPageMetadata({
    path: publicPaths.home,
    title: folioTitle,
    description: folioDescription,
  }),
  verification: {
    google: 'UFJZ46MKkE3Kyb9FY_SpQDnIrtVhWbS8BtaS6bbY_Aw',
    other: { 'msvalidate.01': 'A1E20BF0857BC5E7B290D90D2CF1C3A1' },
  },
}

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
