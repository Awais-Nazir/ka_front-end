import Link from 'next/link'
import { ArrowRight, MessageCircle } from 'lucide-react'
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
      <div className="folio-closing-letterhead">
        <span className="folio-closing-clinic-mark" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none"><rect x="1.5" y="1.5" width="17" height="17" rx="3.5" stroke="currentColor" strokeWidth="1.5" /><path d="M10 5.5v9M5.5 10h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </span>
        <div>
          <span className="folio-closing-clinic-name">CEDAR CLINIC</span>
          <span className="folio-closing-clinic-meta">Cedar Clinic policy · Ref CC-04</span>
        </div>
        <span className="folio-closing-page-chip">Page 2 of 2</span>
      </div>
      <div className="folio-closing-passage-head">
        <span className="folio-closing-clause">2.1</span>
        <p className="folio-closing-passage">{deposit.title}</p>
        <span className="folio-closing-source-tag">Source: page 2</span>
      </div>
      <p className="folio-closing-body">{beforeHighlight}{highlight && <mark>{highlight}</mark>}{afterHighlight}</p>
      <div className="folio-closing-paper-foot">
        <span>418 North Oak St · Appointments &amp; billing terms</span>
        <span>2 / 2</span>
      </div>
    </div>
    <svg className="folio-closing-thread" viewBox="0 0 120 84" fill="none" aria-hidden="true">
      <path pathLength={1} d="M44 2 C16 24, 14 66, 98 76" />
      <circle cx="44" cy="4" r="3" />
    </svg>
    <div className="folio-closing-conversation">
      <p className="folio-closing-question">{deposit.example}</p>
      <p className="folio-closing-answer">
        <MessageCircle aria-hidden="true" />
        <span>Yes. It goes toward your bill when you attend.</span>
        <span className="folio-closing-answer-chip">p. 2</span>
      </p>
    </div>
  </figure>
}

export function ClosingCTA({ start, startLabel }: { start: string; startLabel: string }) {
  return <section id="get-started" className="folio-closing" data-theme="deep-green" aria-labelledby="final-title">
    <div className="folio-closing-ambient" aria-hidden="true">
      <svg className="folio-closing-ambient-svg" viewBox="0 0 1200 420" fill="none" preserveAspectRatio="xMidYMid slice">
        <g className="folio-closing-ambient-sheet">
          <rect x="34" y="44" width="160" height="210" rx="12" />
          <line x1="56" y1="84" x2="152" y2="84" />
          <line x1="56" y1="108" x2="168" y2="108" />
          <line x1="56" y1="132" x2="132" y2="132" />
        </g>
        <path d="M980 28 H1158 V270 H980 Z" />
      </svg>
    </div>
    <div className="folio-wrap folio-closing-layout">
      <div>
        <h2 id="final-title">Your first chatbot starts with a document.</h2>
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
