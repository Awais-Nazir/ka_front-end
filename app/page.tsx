'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowUpRight, FileText, Link2, Palette } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Brand } from '@/components/brand'
import { useProductInfo } from '@/lib/product-info'
import { ClinicExample } from '@/components/hosted/clinic-example'

const workflow = [
  { icon: FileText, title: 'Add your information', text: 'Upload FAQs, service details, or policies as text PDFs. Pick the files visitors can ask about.' },
  { icon: Palette, title: 'Make it yours', text: 'Set a name, greeting, colors, and a message for questions your chatbot can’t answer.' },
  { icon: Link2, title: 'Share it with visitors', text: 'Send a link on WhatsApp or add a bubble to your website. Review recent questions in Folio.' },
]
const questions = [
  ['Do I need a website?', 'You can share a Folio chat link anywhere you send a link. To add the website bubble, paste a short snippet into your site’s code or send it to your web editor.'],
  ['Which documents can visitors see?', 'Your library starts private. The visitor chatbot uses the ready PDFs you select and confirm as public sources. Visitors may see excerpts and file names.'],
  ['What happens when the chat can’t answer?', 'Folio shows the fallback message you set. You can include a public email address, phone number, or another way for visitors to reach you.'],
  ['Can I see what people ask?', 'The Questions inbox shows recent visitor questions and whether the chatbot found a supported answer. Questions are available for up to seven days.'],
]

export default function Home() {
  const info = useProductInfo()
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace('/dashboard/documents')
  }, [isAuthenticated, isLoading, router])
  const messageLimit = info?.max_messages_per_day ?? 50
  return <div className="site">
    <header className="site-header"><div className="site-wrap header-inner">
      <Brand/><nav aria-label="Main navigation"><a href="#workflow">How it works</a><a href="#free">Free plan</a><a href="#questions">FAQ</a></nav>
      <div className="header-actions"><Link href="/auth/login">Sign in</Link><Button asChild className="header-cta"><Link href="/auth/register">Get started <ArrowUpRight/></Link></Button></div>
    </div></header>
    <main>
      <section className="site-wrap hero">
        <div className="hero-copy">
          <h1>A chatbot for <em className="block">your business.</em></h1>
          <p>Turn your PDFs into answers visitors can find on your website or through a shareable link. Choose what goes public and give your chatbot a look and greeting of its own.</p>
          <div className="hero-actions"><Button asChild className="hero-button"><Link href="/auth/register">Create a free chatbot <ArrowRight/></Link></Button><Button asChild variant="outline" className="hero-button"><a href="#clinic-example">Try the example</a></Button></div>
        </div>
        <ClinicExample />
      </section>
      <section className="workflow" id="workflow"><div className="site-wrap">
        <div className="section-intro"><h2>How it works</h2></div>
        <div className="workflow-grid">{workflow.map(({icon: Icon, title, text}) => <article key={title}><div className="step-top"><Icon size={21} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
      <section className="site-wrap free-plan" id="free" aria-labelledby="free-title">
        <div className="space-y-3">
          <h2 id="free-title">The Free plan</h2>
          <p className="max-w-lg text-muted-foreground">Get one customizable chatbot, a shareable link, and a bubble for one website. The public chat includes a Powered by Folio badge.</p>
        </div>
        <dl className="free-plan-limits">
          <div><dt>Messages per day</dt><dd>{messageLimit}</dd></div>
          <div><dt>Stored PDF pages</dt><dd>{info?.max_pdf_pages ?? 10}</dd></div>
          <div><dt>Uploads per day</dt><dd>{info?.max_uploads_per_day ?? 3}</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">The daily allowance is shared by the website bubble, shareable link, preview, and private chat. Upload text PDFs up to {info?.max_upload_size_mb ?? 10} MB each.</p>
      </section>
      <section className="site-wrap faq" id="questions"><h2>Common questions.</h2><Accordion type="single" collapsible>
        <AccordionItem value="providers"><AccordionTrigger>Which AI services process my files?</AccordionTrigger><AccordionContent>{info ? `This deployment uses ${info.embedding_provider} for text embeddings and ${info.answer_provider} for answers. Document text is processed by the embedding provider; retrieved passages and conversation context are processed by the answer provider.` : 'Provider details are temporarily unavailable.'}</AccordionContent></AccordionItem>
        {questions.map(([q,a]) => <AccordionItem key={q} value={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></section>
    </main>
    <footer className="site-footer"><div className="site-wrap"><Brand/><Link href="/auth/login">Sign in <ArrowUpRight size={14}/></Link></div></footer>
  </div>
}
