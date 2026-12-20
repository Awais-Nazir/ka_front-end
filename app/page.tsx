import { redirect } from 'next/navigation'
import { folioMarketingUrl } from '@/lib/folio-seo'
export default function Home() { redirect(folioMarketingUrl) }
