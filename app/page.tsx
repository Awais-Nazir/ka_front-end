'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowUpRight, Files, MessageSquareText, ScanText } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Brand } from '@/components/brand'
import { useProductInfo } from '@/lib/product-info'
import { WorkspaceExample } from '@/components/workspace-example'
import { ClinicExample } from '@/components/hosted/clinic-example'

const workflow = [
  { icon: Files, title: 'Build your library', text: 'Bring reports, papers, and notes together in one document workspace.' },
  { icon: MessageSquareText, title: 'Ask in plain language', text: 'Start a conversation with your files and follow up as you read.' },
  { icon: ScanText, title: 'Trace the source', text: 'Follow citations back to the passages behind each answer.' },
]
const questions = [
  ['Which files can I upload?', 'Upload PDFs with selectable text from the document library.'],
  ['Where do the answers come from?', 'Folio uses the documents in your workspace to answer questions. When a response includes citations, you can inspect the supporting excerpt.'],
  ['What happens to my documents?', 'Documents are stored for your workspace and processed for search. Retrieved text is sent to the configured AI provider to generate answers. Delete documents from the library when you no longer need them. Saved chats can retain quoted passages; delete those conversations separately.'],
  ['Can I try it without my own files?', 'Yes. Use the live example above without an account, or add the sample policies to your signed-in library and compare them in chat.'],
  ['Can answers be wrong?', 'Yes. Check the source passages before relying on an answer. Missing information should be treated as unknown, and a citation is not a guarantee that an answer is correct.'],
  ['Can I revisit a conversation?', 'Yes. Open Chats in your workspace and select a previous conversation to continue where you left off.'],
]

export default function Home() {
  const info = useProductInfo()
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace('/dashboard/documents')
  }, [isAuthenticated, isLoading, router])
  return <div className="site">
    <header className="site-header"><div className="site-wrap header-inner">
      <Brand/><nav aria-label="Main navigation"><a href="#workflow">How it works</a><a href="#questions">FAQ</a></nav>
      <div className="header-actions"><Link href="/auth/login">Sign in</Link><Button asChild className="header-cta"><Link href="/auth/register">Get started <ArrowUpRight/></Link></Button></div>
    </div></header>
    <main>
      <section className="site-wrap hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/>FOR POLICY AND OPERATIONS TEAMS</div>
          <h1>Know what changed.<br/><em>Check the evidence.</em></h1>
          <p>Compare policy versions, extract changed limits and deadlines, and check the passages behind each answer. Keep the original documents close while you review.</p>
          <div className="hero-actions"><Button asChild className="hero-button"><Link href="/auth/register">Create workspace <ArrowRight/></Link></Button><Button asChild variant="outline"><a href="#live-example">Try the live example</a></Button></div>
          <div className="file-types"><Files size={16}/> Text PDFs</div>
        </div>
        <WorkspaceExample/>
      </section>
      <section className="workflow" id="workflow"><div className="site-wrap">
        <div className="section-intro"><div className="eyebrow"><span className="eyebrow-line"/>THE WORKFLOW</div><h2>From file to finding.</h2></div>
        <div className="workflow-grid">{workflow.map(({icon: Icon, title, text}, index) => <article key={title}><div className="step-top"><Icon size={21}/><span>0{index + 1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
      <ClinicExample />
      <section className="site-wrap faq" id="questions"><h2>Common questions.</h2><Accordion type="single" collapsible>
        <AccordionItem value="limits"><AccordionTrigger>What are the file and workspace limits?</AccordionTrigger><AccordionContent>{info ? `Up to ${info.max_upload_size_mb} MB per file, ${info.max_pdf_pages} stored PDF pages, and ${info.max_uploads_per_day} uploads per day. PDFs must contain selectable text.` : 'Live limits could not be loaded. The upload form displays server limits when the backend is available.'}</AccordionContent></AccordionItem>
        <AccordionItem value="pricing"><AccordionTrigger>What does Folio cost?</AccordionTrigger><AccordionContent>{info?.pricing || 'Pricing information is temporarily unavailable.'}</AccordionContent></AccordionItem>
        <AccordionItem value="providers"><AccordionTrigger>Which AI services process my files?</AccordionTrigger><AccordionContent>{info ? `This deployment uses ${info.embedding_provider} for text embeddings and ${info.answer_provider} for answers. Document text is processed by the embedding provider; retrieved passages and conversation context are processed by the answer provider.` : 'Provider details are temporarily unavailable.'}</AccordionContent></AccordionItem>
        {questions.map(([q,a]) => <AccordionItem key={q} value={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></section>
    </main>
    <footer className="site-footer"><div className="site-wrap"><Brand/><Link href="/auth/login">Sign in <ArrowUpRight size={14}/></Link></div></footer>
  </div>
}
