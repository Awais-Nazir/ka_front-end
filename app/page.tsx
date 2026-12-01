'use client'

import { useId, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CirclePlay, Menu, X } from 'lucide-react'
import { Brand } from '@/components/brand'
import { HomeFooter } from '@/components/folio-footer'
import { ChannelsShowcase } from '@/components/marketing/channels-showcase'
import { ClosingCTA } from '@/components/marketing/closing-section'
import { DemoRecordings } from '@/components/marketing/demo-recordings'
import { FolioFAQ } from '@/components/marketing/folio-faq'
import { HowItWorks } from '@/components/marketing/how-it-works'
import { PricingSection } from '@/components/marketing/pricing-section'
import { ProductDemo } from '@/components/marketing/product-demo'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import './home.css'

export default function Home() {
  const { isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const navigationId = useId()
  const start = isAuthenticated ? '/dashboard/chatbot' : '/auth/register'
  const startLabel = isAuthenticated ? 'Open workspace' : 'Create a free chatbot'

  function closeMenu() { setMenuOpen(false) }

  return <div className="folio-home">
    <a href="#home-main" className="folio-skip">Skip to content</a>
    <header className="folio-home-nav" data-theme="paper">
      <div className="folio-wrap folio-nav-row" onKeyDown={event => {
        if (event.key !== 'Escape' || !menuOpen) return
        closeMenu()
        menu.current?.focus()
      }}>
        <Brand />
        <Button ref={menu} className="folio-menu-toggle" variant="ghost" aria-expanded={menuOpen}
          aria-controls={navigationId} onClick={() => setMenuOpen(value => !value)}>
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}Menu
        </Button>
        <nav id={navigationId} aria-label="Main navigation" data-open={menuOpen}>
          <div className="folio-nav-links">
            <a href="#demo" onClick={closeMenu}>Try the demo</a>
            <a href="#how-it-works" onClick={closeMenu}>How it works</a>
            <a href="#free" onClick={closeMenu}>Pricing</a>
          </div>
          <div className="folio-nav-account">
            {!isAuthenticated && <Link href="/auth/login" onClick={closeMenu}>Sign in</Link>}
            <Button asChild variant="outline" className="folio-secondary">
              <Link href={start} onClick={closeMenu}>{isAuthenticated ? 'Workspace' : 'Get started'}</Link>
            </Button>
            <ThemeSwitch menuClassName="folio-home-theme-menu" />
          </div>
        </nav>
      </div>
    </header>
    <main id="home-main" tabIndex={-1}>
      <section className="folio-wrap folio-hero" data-theme="paper" aria-labelledby="home-title">
        <h1 id="home-title">
          <span>Your customers ask.</span>{' '}
          <span>Your PDFs answer.</span>
        </h1>
        <div className="folio-hero-actions">
          <Button asChild className="folio-primary"><Link href={start}>{startLabel}<ArrowRight aria-hidden="true" /></Link></Button>
          <Button asChild variant="ghost" className="folio-watch"><a href="#walkthrough"><CirclePlay aria-hidden="true" />Watch the demo</a></Button>
        </div>
      </section>

      <HowItWorks start={start} />

      <section className="folio-band" data-theme="paper" id="walkthrough" aria-label="Folio demo videos">
        <div className="folio-wrap folio-section folio-walkthrough">
          <DemoRecordings />
        </div>
      </section>

      <div className="folio-wrap folio-section folio-live-demo" data-theme="forest">
        <ProductDemo />
      </div>

      <ChannelsShowcase />

      <PricingSection />

      <FolioFAQ />

      <ClosingCTA start={start} startLabel={startLabel} />
    </main>

    <HomeFooter start={start} isAuthenticated={isAuthenticated} />
  </div>
}
