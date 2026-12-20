import Link from 'next/link'
import { folioMarketingUrl } from '@/lib/folio-seo'

export function FolioMark({ size = 28 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
    <path d="M2 6 8 3v22l-6 2zm10-2 6-2v19l-6 2zm10-2 5-2v17l-5 2z" />
  </svg>
}

export function Brand({ href = folioMarketingUrl }: { href?: string } = {}) {
  return <Link href={href} aria-label="Folio home" className="brand"><span><FolioMark /></span>folio</Link>
}
