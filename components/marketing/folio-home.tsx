'use client'

import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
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
import { publicPaths } from '@/lib/folio-seo'

export function FolioHome() {
  const { isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)
  const touchPress = useRef<Element>(null)
  const navigationId = useId()
  const start = isAuthenticated ? '/dashboard/chatbot' : '/auth/register'
  const startLabel = isAuthenticated ? 'Open workspace' : 'Create a free chatbot'

  useEffect(() => {
    const content = main.current
    if (!content || !('IntersectionObserver' in window)) return

    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const targets = content.querySelectorAll(
      'h2, .folio-recording-stage, .folio-how-route, .folio-closing-paper mark',
    )
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        if (preference.matches) entry.target.setAttribute('data-motion-active', '')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -16px 0px' })

    function syncMotionPreference() {
      observer.disconnect()
      for (const target of targets) {
        if (!target.hasAttribute('data-motion-active') && preference.matches) observer.observe(target)
      }
    }

    syncMotionPreference()
    preference.addEventListener('change', syncMotionPreference)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', syncMotionPreference)
    }
  }, [])

  function closeMenu() { setMenuOpen(false) }

  function releaseTouchPress(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return
    touchPress.current?.removeAttribute('data-touch-pressed')
    touchPress.current = null
  }

  function showTouchPress(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch' || !event.isPrimary || !(event.target instanceof Element)) return
    releaseTouchPress(event)
    const control = event.target.closest('a[href], button, summary')
    if (!control || !event.currentTarget.contains(control) || control.matches(':disabled, [aria-disabled="true"]')) return
    touchPress.current = control
    control.setAttribute('data-touch-pressed', '')
  }

  return <div className="folio-home" onPointerDown={showTouchPress} onPointerUp={releaseTouchPress} onPointerCancel={releaseTouchPress}>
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
            <Link href={publicPaths.guides} onClick={closeMenu}>Guides</Link>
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
    <main id="home-main" tabIndex={-1} ref={main}>
      <section className="folio-wrap folio-hero" data-theme="paper" aria-labelledby="home-title">
        <div className="folio-hero-backdrop" aria-hidden="true">
          <svg className="folio-policy-sketch" viewBox="0 0 144 164" fill="none">
            <path d="M15 18 109 9l12 131-94 9z" />
            <path className="folio-sketch-paper" d="M29 22h75l17 17v109H29z" />
            <path d="M104 22v17h17M43 23v124M52 47h26m-26 13h54m-54 8h42m-42 32h53m-53 9h32m-32 17h44" />
            <path className="folio-sketch-bracket" d="M54 77h-5v13h5m39-13h5v13h-5M56 84h34" />
          </svg>
          <svg className="folio-reply-sketch" viewBox="0 0 152 76" fill="none">
            <path className="folio-sketch-paper" d="M13 9h123q5 0 5 5v40q0 5-5 5h-15l-10 10V59H13q-5 0-5-5V14q0-5 5-5z" />
            <path className="folio-sketch-bracket" d="M29 22h-5v14h5" />
            <path d="M35 24h78m-78 9h62m-62 12h36" />
          </svg>
        </div>
        <h1 id="home-title">
          <span>Your customers ask.</span>{' '}
          <span>Your documents answer.</span>
        </h1>
        <p className="folio-hero-description">
          Turn approved business documents into a chatbot you can share as a link or embed on your website.
        </p>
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
