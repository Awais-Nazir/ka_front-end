'use client'

import { useId, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check, Globe2, Link2, Menu, X } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ClinicExample } from '@/components/hosted/clinic-example'
import { ClinicPdfExample } from '@/components/hosted/clinic-pdf-example'
import { folioContactEmail } from '@/components/public-info-page'
import { ThemeSwitch } from '@/components/theme-switch'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { useAuth } from '@/lib/auth-context'
import { upgradeRequestLink, useProductInfo } from '@/lib/product-info'
import builderPhoto from '@/public/awais-nazir.webp'
import inboxScreenshot from '@/public/cedar-clinic-questions.webp'
import './home.css'

const questions = [
  ['Do I need a website?', 'No. Turn on your shareable link and send it on WhatsApp, by email, or from your business profile. Visitors can ask questions without an account.'],
  ['Which documents can visitors ask about?', 'Your PDFs start private. Visitors can ask about ready PDFs you select and confirm for the visitor chatbot.'],
  ['What happens when the chat can’t answer?', 'It shows the message you set. You can add a public phone number, email address, or another way to reach your business.'],
  ['Can I see what people ask?', 'Yes. The Questions inbox shows recent questions and whether Folio found an answer. It keeps questions for up to seven days.'],
  ['What happens if I use all my daily messages?', 'Your visitor chat, test chat and private chats share the allowance. They can accept more messages at the next daily reset. The Usage page shows that time.'],
]

export default function Home() {
  const info = useProductInfo()
  const { isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const start = isAuthenticated ? '/dashboard/chatbot' : '/auth/register'
  const startLabel = isAuthenticated ? 'Open workspace' : 'Create a free chatbot'
  const messages = info?.max_messages_per_day ?? 50
  const pages = info?.max_pdf_pages ?? 10
  const uploads = info?.max_uploads_per_day ?? 3
  const size = info?.max_upload_size_mb ?? 10
  const limits = [
    ['Chatbots', '1'],
    ['Messages per day', messages],
    ['PDF pages stored', pages],
    ['PDF uploads per day', uploads],
    ['Maximum size per PDF', size + ' MB'],
    ['Websites for the widget', '1'],
    ['Public chat branding', 'Powered by Folio'],
  ]

  return <div className="folio-home">
    <a href="#home-main" className="folio-skip">Skip to content</a>
    <header className="folio-home-nav">
      <div className="folio-home-wrap folio-nav-row" onKeyDown={event => {
        if (event.key !== 'Escape' || !menuOpen) return
        setMenuOpen(false)
        menuButton.current?.focus()
      }}>
        <Brand />
        <button type="button" className="folio-menu-toggle" ref={menuButton} aria-expanded={menuOpen}
          aria-controls={menuId} onClick={() => setMenuOpen(value => !value)}>
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}Menu
        </button>
        <nav id={menuId} aria-label="Main navigation" data-open={menuOpen}>
          <div className="folio-nav-links">
            <a href="#workflow" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#free" onClick={() => setMenuOpen(false)}>Free plan</a>
            <a href="#questions" onClick={() => setMenuOpen(false)}>FAQ</a>
          </div>
          <div className="folio-nav-account">
            {!isAuthenticated && <Link href="/auth/login" onClick={() => setMenuOpen(false)}>Sign in</Link>}
            <Link className="folio-outline-link" href={start} onClick={() => setMenuOpen(false)}>
              {isAuthenticated ? 'Workspace' : 'Get started'}
            </Link>
            <ThemeSwitch />
          </div>
        </nav>
      </div>
    </header>

    <main id="home-main" tabIndex={-1}>
      <section className="folio-home-wrap folio-home-hero" aria-labelledby="home-title">
        <div className="folio-hero-copy">
          <h1 id="home-title">Stop answering 'what time do you open?' all day.</h1>
          <p>Upload your hours, prices and policies as a PDF. Folio turns them into a chatbot your customers can ask, on your website or through a link.</p>
          <div className="folio-hero-actions">
            <Link className="folio-primary-link" href={start}>{startLabel}<ArrowRight size={17} aria-hidden="true" /></Link>
            <a className="folio-text-link" href="#clinic-example">Try the demo</a>
          </div>
          <ul className="folio-hero-details">
            <li><Check size={15} aria-hidden="true" />Your files start private</li>
            <li><Check size={15} aria-hidden="true" />Share a link even without a website</li>
          </ul>
        </div>
        <ClinicExample />
      </section>

      <section id="workflow" className="folio-home-band" aria-labelledby="workflow-title">
        <div className="folio-home-wrap folio-home-section">
          <div className="folio-section-intro">
            <h2 id="workflow-title">From your PDF to the answer</h2>
            <p>Choose a PDF customers can use. When they ask about your hours, Folio looks for the answer in that document.</p>
          </div>
          <ClinicPdfExample />
        </div>
      </section>

      <section className="folio-home-wrap folio-home-section" aria-labelledby="owner-title">
        <div className="folio-section-intro">
          <h2 id="owner-title">See what customers asked</h2>
          <p>Review the last seven days of questions. If Folio couldn’t answer one, you’ll know what to add to your PDF.</p>
        </div>
        <div className="folio-owner-grid">
          <figure className="folio-inbox-figure">
            <Image src={inboxScreenshot} sizes="(max-width: 820px) 100vw, 760px"
              alt="Folio Questions inbox with a Cedar Clinic hours question marked Answered and an accessibility question marked No answer found" />
            <figcaption>Folio’s Questions inbox with sample questions from Cedar Clinic.</figcaption>
            <a className="folio-text-link" href={inboxScreenshot.src}>View the full screenshot</a>
          </figure>
          <div className="folio-owner-options">
            <article>
              <Link2 size={22} aria-hidden="true" />
              <h3>Share a link</h3>
              <p>Send it on WhatsApp, by email, or from your business profile. Customers can ask without creating an account.</p>
            </article>
            <article>
              <Globe2 size={22} aria-hidden="true" />
              <h3>Add it to your website</h3>
              <p>Follow the steps for your website builder, or send the code to the person who looks after your site. Folio shows when the chat button has been seen on your site.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="folio-home-band" aria-labelledby="limits-title">
        <div className="folio-home-wrap folio-home-section folio-editorial-row">
          <h2 id="limits-title">What Folio can’t do (yet)</h2>
          <dl className="folio-definition-list">
            <div><dt>Read every kind of PDF</dt><dd>Upload a PDF with selectable text. Image-only scans and password-protected PDFs are unsupported.</dd></div>
            <div><dt>Store PDFs of any size</dt><dd>Free workspaces can store {pages} PDF pages in total, with up to {size} MB per PDF.</dd></div>
            <div><dt>Keep answering after the daily limit</dt><dd>Free workspaces share {messages} daily messages across all chats. Visitors can try again after the reset.</dd></div>
            <div><dt>Answer from information you haven’t shared</dt><dd>When the chat can’t find an answer in the PDFs you chose, it shows the message you set.</dd></div>
          </dl>
        </div>
      </section>

      <section className="folio-home-wrap folio-home-section folio-builder" aria-labelledby="builder-title">
        <Image src={builderPhoto} sizes="(max-width: 600px) 112px, 160px" alt="Awais Nazir, developer of Folio" />
        <div>
          <h2 id="builder-title">A note from the builder</h2>
          <p>I’m Awais, the developer behind Folio. I built it for the everyday questions a business already answers in a PDF, like opening hours, prices and how to book. You can choose what visitors can ask about, try the chat yourself, and tell it how people can reach you when it doesn’t know the answer. If setting it up is confusing, I’d like to hear where you got stuck.</p>
        </div>
      </section>

      <section id="free" className="folio-home-band" aria-labelledby="free-title">
        <div className="folio-home-wrap folio-home-section folio-editorial-row">
          <div className="folio-section-intro">
            <h2 id="free-title">Start with one free chatbot</h2>
            <p>Set a name, greeting, and colors. Share your chat as a link and add it to your website.</p>
            <a className="folio-text-link" href={upgradeRequestLink(info?.support_email)}>Ask about an upgrade</a>
          </div>
          <dl className="folio-plan-list">
            {limits.map(([label, limit]) => <div key={label}><dt>{label}</dt><dd>{limit}</dd></div>)}
          </dl>
        </div>
      </section>

      <section id="questions" className="folio-home-wrap folio-home-section folio-editorial-row" aria-labelledby="faq-title">
        <h2 id="faq-title">Common questions</h2>
        <Accordion type="single" collapsible className="folio-home-faq">
          {questions.map(([question, answer]) => <AccordionItem key={question} value={question}>
            <AccordionTrigger>{question}</AccordionTrigger><AccordionContent>{answer}</AccordionContent>
          </AccordionItem>)}
          <AccordionItem value="providers">
            <AccordionTrigger>How does Folio use my documents?</AccordionTrigger>
            <AccordionContent>
              Folio makes your PDF text searchable. When you ask a question, it sends relevant passages and conversation context to the answer provider.
              {info && ` We use ${info.embedding_provider} to make the text searchable and ${info.answer_provider} to prepare answers.`}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <section className="folio-home-band" aria-labelledby="final-title">
        <div className="folio-home-wrap folio-home-section folio-final-action">
          <h2 id="final-title">Give customers a place to ask.</h2>
          <Link className="folio-primary-link" href={start}>{startLabel}<ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </main>

    <footer className="folio-home-footer">
      <div className="folio-home-wrap">
        <Brand />
        <nav aria-label="About Folio">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <a href={'mailto:' + (info?.support_email || folioContactEmail)}>Contact</a>
        </nav>
      </div>
    </footer>
  </div>
}
