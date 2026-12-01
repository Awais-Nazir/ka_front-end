import Link from 'next/link'
import { ArrowRight, FileText, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cedarClinicPassages } from '@/lib/cedar-clinic-example'
import './closing-section.css'

function PolicyExample() {
  const deposit = cedarClinicPassages.find(passage => passage.id === 'deposit')
  if (!deposit) return null

  const depositRule = deposit.text.match(/^[^.]+\./)?.[0] ?? deposit.text
  const [beforeHighlight, highlight, afterHighlight] = depositRule.split(/(goes toward the visit total)/)

  return <figure className="folio-closing-example">
    <figcaption className="sr-only">Example answer from Cedar Clinic’s sample policy</figcaption>
    <div className="folio-closing-paper">
      <div className="folio-closing-filename"><FileText aria-hidden="true" />Cedar Clinic policy.pdf</div>
      <p className="folio-closing-passage">{deposit.title}</p>
      <p>{beforeHighlight}{highlight && <mark data-motion-on-view>{highlight}</mark>}{afterHighlight}</p>
    </div>
    <div className="folio-closing-conversation">
      <p className="folio-closing-question">{deposit.example}</p>
      <p className="folio-closing-answer" data-motion-on-view><MessageCircle aria-hidden="true" /><span>Yes. It goes toward your bill when you attend.</span></p>
    </div>
  </figure>
}

export function ClosingCTA({ start, startLabel }: { start: string; startLabel: string }) {
  return <section id="get-started" className="folio-closing" data-theme="deep-green" aria-labelledby="final-title">
    <div className="folio-wrap folio-closing-layout">
      <div>
        <h2 id="final-title">Your first chatbot starts with a PDF.</h2>
        <div className="folio-closing-actions">
          <Button asChild className="folio-primary">
            <Link href={start}>{startLabel}<ArrowRight aria-hidden="true" /></Link>
          </Button>
          <a className="folio-closing-demo" href="#demo">Try the demo first</a>
        </div>
        <p className="folio-closing-reassurance">Free plan. No card needed.</p>
      </div>
      <PolicyExample />
    </div>
  </section>
}
