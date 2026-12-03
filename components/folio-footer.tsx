import Image from 'next/image'
import Link from 'next/link'
import { Brand } from '@/components/brand'
import { folioQuestionLink } from '@/lib/folio-contact'
import { publicPaths } from '@/lib/folio-seo'
import builderPhoto from '@/public/awais-nazir.webp'
import './folio-footer.css'

const legalLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
]

export function HomeFooter({ start, isAuthenticated }: { start: string; isAuthenticated: boolean }) {
  const footerGroups = [
    {
      title: 'Product',
      links: [
        { label: 'How it works', href: '#how-it-works' },
        { label: 'Free plan', href: '#free' },
        { label: 'FAQ', href: '#faq' },
        { label: 'Guides', href: publicPaths.guides },
      ],
    },
    {
      title: 'Account',
      links: isAuthenticated
        ? [{ label: 'Open workspace', href: start }]
        : [{ label: 'Sign in', href: '/auth/login' }, { label: 'Create a free chatbot', href: start }],
    },
    { title: 'Legal', links: legalLinks },
  ]

  return <footer className="folio-site-footer" data-theme="forest" id="site-footer">
    <div className="folio-wrap">
      <div className="folio-footer-columns">
        <div className="folio-footer-person">
          <div className="folio-footer-attribution">
            <Image src={builderPhoto} width={56} height={56} alt="Awais Nazir, the developer of Folio" className="folio-footer-photo" />
            <p>Built by Awais Nazir in Islamabad.</p>
          </div>
          <a className="folio-footer-email" href={folioQuestionLink}>Email Awais</a>
        </div>
        <nav className="folio-footer-nav" aria-label="Footer">
          {footerGroups.map(({ title, links }) => <section key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(({ label, href }) => <li key={href}>
                {href.startsWith('#') ? <a href={href}>{label}</a> : <Link href={href}>{label}</Link>}
              </li>)}
            </ul>
          </section>)}
        </nav>
        <div className="folio-footer-brand">
          <Brand />
          <p>Turn your documents into a chatbot your customers can ask.</p>
        </div>
      </div>
      <p className="folio-footer-copyright">© {new Date().getUTCFullYear()} Folio</p>
    </div>
  </footer>
}

export function CompactFooter() {
  return <footer className="folio-compact-footer" data-theme="sand">
    <nav className="site-wrap" aria-label="Footer">
      <a href={folioQuestionLink}>Email Awais</a>
      {legalLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
    </nav>
  </footer>
}
