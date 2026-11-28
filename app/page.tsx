'use client'

import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, FileText, Globe2, Link2, MessageCircle } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Brand } from '@/components/brand'
import { upgradeRequestLink, useProductInfo } from '@/lib/product-info'
import { ClinicExample } from '@/components/hosted/clinic-example'

const workflow = [
  { icon: FileText, title: 'Upload your answers', text: 'Start with a PDF of your hours, services, or FAQs. Choose which files your visitors can ask about.' },
  { icon: MessageCircle, title: 'Try a few questions', text: 'Check the answers in a private preview. Set a greeting and tell visitors how to reach you if the chat comes up short.' },
  { icon: Link2, title: 'Share your chat', text: 'Send a link or put a chat button on your site. See recent visitor questions in your dashboard.' },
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
  const start = isAuthenticated ? '/dashboard/documents' : '/auth/register'
  const startLabel = isAuthenticated ? 'Open workspace' : 'Create a free chatbot'
  const messageLimit = info?.max_messages_per_day ?? 50
  return <div className="site">
    <header className="site-header"><div className="site-wrap header-inner">
      <Brand/><nav aria-label="Main navigation"><a href="#workflow">How it works</a><a href="#free">Free plan</a><a href="#questions">FAQ</a></nav>
      <div className="header-actions">
        {!isAuthenticated && <Link href="/auth/login">Sign in</Link>}
        <Button asChild className="header-cta"><Link href={start}>{isAuthenticated ? 'Workspace' : 'Get started'} <ArrowUpRight aria-hidden="true"/></Link></Button>
      </div>
    </div></header>
    <main>
      <section className="site-wrap hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Give visitors answers <em>from your own documents.</em></h1>
          <p>Upload a PDF with your business information. Folio gives visitors a chat they can use to ask about things like opening hours, bookings, and your services.</p>
          <div className="hero-actions"><Button asChild className="hero-button"><Link href={start}>{startLabel} <ArrowRight aria-hidden="true"/></Link></Button><Button asChild variant="outline" className="hero-button"><a href="#clinic-example">Try the example</a></Button></div>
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
        <h2 id="sharing-title">Put the chat where people ask.</h2>
        <div className="sharing-grid">
          <article><Link2 size={23} aria-hidden="true"/><div><h3>Send a link</h3><p>Copy your chat link into WhatsApp, an email, or your business profile. Visitors can open it without creating an account.</p></div></article>
          <article><Globe2 size={23} aria-hidden="true"/><div><h3>Add a website button</h3><p>Paste a short piece of code into your site’s settings or send it to your web editor. Folio shows when the button has loaded on your site.</p></div></article>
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
    <footer className="site-footer"><div className="site-wrap"><Brand/><Link href={start}>{startLabel} <ArrowUpRight size={14} aria-hidden="true"/></Link></div></footer>
  </div>
}
