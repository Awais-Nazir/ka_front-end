import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowUpRight'
import Link from 'next/link'
import { folioQuestionLink } from '@/lib/folio-contact'
import './folio-footer.css'

const legalLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
]

export function CompactFooter() {
  return <footer className="folio-compact-footer" data-theme="sand">
    <nav className="site-wrap" aria-label="Footer">
      <a href={folioQuestionLink}><span>Email Awais</span><ArrowUpRightIcon size={14} aria-hidden="true" /></a>
      {legalLinks.map(({ label, href }) => <Link key={href} href={href}><span>{label}</span><ArrowUpRightIcon size={14} aria-hidden="true" /></Link>)}
    </nav>
  </footer>
}
