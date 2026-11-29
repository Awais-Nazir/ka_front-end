'use client'

import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, FileText, Globe2, Link2, MessageCircle } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Brand } from '@/components/brand'
import { upgradeRequestLink, useProductInfo } from '@/lib/product-info'
import { ClinicExample } from '@/components/hosted/clinic-example'
import { ThemeSwitch } from '@/components/theme-switch'
import { folioContactEmail } from '@/components/public-info-page'

const workflow = [
  { icon: FileText, title: 'Add your business information', text: 'Upload a PDF of your hours, services, prices, or policies. Choose what customers can ask about.' },
  { icon: MessageCircle, title: 'Test what customers will see', text: 'Try real questions and set a message that tells visitors how to reach you when the chat needs help.' },
  { icon: Link2, title: 'Put your chat to work', text: 'Add a website widget or share your link. Review recent questions to see what customers still need to know.' },
]
const questions = [
  ['Do I need a website?', 'You can share a Folio chat link anywhere you send a link. To add the website bubble, paste a short snippet into your site’s code or send it to your web editor.'],
  ['Which documents can visitors ask about?', 'Your library starts private. The visitor chatbot can answer from the PDFs you select for it. Answers may include information from those documents.'],
  ['What happens when the chat can’t answer?', 'Folio shows the fallback message you set. You can include a public email address, phone number, or another way for visitors to reach you.'],
  ['Can I see what people ask?', 'The Questions inbox shows recent visitor questions and whether the chatbot found a supported answer. Questions are available for up to seven days.'],
  ['What happens if I use all my daily messages?', 'Chats become available again when your daily allowance resets at midnight in your workspace time zone. You can check the next reset on the Usage page.'],
]

export default function Home() {
  const info = useProductInfo()
  const { isAuthenticated } = useAuth()
  const start = isAuthenticated ? '/dashboard/chatbot' : '/auth/register'
  const startLabel = isAuthenticated ? 'Open workspace' : 'Create a free chatbot'
  const messageLimit = info?.max_messages_per_day ?? 50
  return <div className="site">
    <header className="site-header"><div className="site-wrap header-inner">
      <Brand/><nav aria-label="Main navigation"><a href="#workflow">How it works</a><a href="#free">Free plan</a><a href="#questions">FAQ</a></nav>
      <div className="header-actions">
        {!isAuthenticated && <Link href="/auth/login">Sign in</Link>}
        <Button asChild variant="outline" className="header-cta"><Link href={start}>{isAuthenticated ? 'Workspace' : 'Get started'}</Link></Button>
        <ThemeSwitch />
      </div>
    </div></header>
    <main>
      <section className="site-wrap hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Give visitors the answers they need <em>to book or buy.</em></h1>
          <p>Help customers find your hours, services, and booking details while they’re still on your site. Folio turns your business PDFs into a chatbot you can add to your website or share as a link.</p>
          <div className="hero-actions"><Button asChild className="hero-button"><Link href={start}>{startLabel} <ArrowRight aria-hidden="true"/></Link></Button><Button asChild variant="outline" className="hero-button"><a href="#clinic-example">Try the demo</a></Button></div>
          <ul className="hero-checks">
            <li><Check size={15} aria-hidden="true"/>Your files start private</li>
            <li><Check size={15} aria-hidden="true"/>Share a link even without a website</li>
          </ul>
        </div>
        <div className="hero-demo">
          <ClinicExample />
        </div>
      </section>
      <section className="workflow" id="workflow"><div className="site-wrap">
        <div className="section-intro"><h2>How it works</h2></div>
        <div className="workflow-grid">{workflow.map(({icon: Icon, title, text}) => <article key={title}><div className="step-top"><Icon size={21} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
      <section className="site-wrap sharing" aria-labelledby="sharing-title">
        <h2 id="sharing-title">Be there when customers have a question</h2>
        <div className="sharing-grid">
          <article><Globe2 size={23} aria-hidden="true"/><div><h3>On your website</h3><p>Give visitors a place to ask while they’re looking at your services. Add the widget with a small snippet, then check that it’s showing on your site.</p></div></article>
          <article><Link2 size={23} aria-hidden="true"/><div><h3>Wherever you share a link</h3><p>Send the chat through WhatsApp, email, or your business profile. Anyone with the link can ask a question without an account.</p></div></article>
        </div>
      </section>
      <section className="site-wrap free-plan" id="free" aria-labelledby="free-title">
        <div className="space-y-3">
          <h2 id="free-title">Start with one free chatbot.</h2>
          <p className="max-w-lg text-muted-foreground">Set your own name, greeting, and colors. Share a link and add a chat button to one website. Public chats include a Powered by Folio badge.</p>
        </div>
        <dl className="free-plan-limits">
          <div><dt>Messages per day</dt><dd>{messageLimit}</dd></div>
          <div><dt>Stored PDF pages</dt><dd>{info?.max_pdf_pages ?? 10}</dd></div>
          <div><dt>Uploads per day</dt><dd>{info?.max_uploads_per_day ?? 3}</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">All chats share the same daily message allowance. Upload PDFs with selectable text, up to {info?.max_upload_size_mb ?? 10} MB each.</p>
        <div className="mt-5 border-t border-border pt-4 text-sm">
          Need higher limits? <a href={upgradeRequestLink(info?.support_email)} className="font-medium text-primary underline underline-offset-4">Ask about an upgrade</a>
        </div>
      </section>
      <section className="site-wrap faq" id="questions"><h2>Common questions</h2><Accordion type="single" collapsible>
        {questions.map(([q,a]) => <AccordionItem key={q} value={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}
        <AccordionItem value="providers"><AccordionTrigger>How does Folio use my documents?</AccordionTrigger><AccordionContent>
          Folio makes PDF text searchable and sends relevant excerpts and chat context to its answer provider.
          {info && ` We use ${info.embedding_provider} to make the text searchable and ${info.answer_provider} to prepare answers.`}
        </AccordionContent></AccordionItem>
      </Accordion></section>
    </main>
    <footer className="site-footer"><div className="site-wrap flex-wrap gap-y-4"><Brand/>
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm" aria-label="About Folio">
        <Link href="/terms">Terms</Link>
        <Link href="/privacy">Privacy</Link>
        <a href={`mailto:${info?.support_email || folioContactEmail}`}>Contact</a>
      </nav>
      <Link href={start}>{startLabel} <ArrowUpRight size={14} aria-hidden="true"/></Link>
    </div></footer>
  </div>
}
