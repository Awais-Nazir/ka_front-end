'use client'

import { useState } from 'react'
import { CalendarClock, MapPin, MessageCircle, Timer } from 'lucide-react'
import { cedarClinicExamples } from '@/lib/cedar-clinic-example'

const icons = [Timer, CalendarClock, MapPin] as const

export function ClinicExample() {
  const [choice, setChoice] = useState(0)
  const selected = cedarClinicExamples[choice]
  return <section id="clinic-example" className="folio-home-demo" aria-label="Cedar Clinic example chat" tabIndex={-1}>
    <header className="folio-demo-header">
      <span className="folio-demo-avatar">
        <MessageCircle size={20} aria-hidden="true" />
      </span>
      <div>
        <h2>Cedar Clinic</h2>
        <p>Example chat · Choose a question below</p>
      </div>
    </header>
    <div className="folio-demo-body">
      <p className="folio-demo-reply">Hi! Ask me about hours, booking, or directions.</p>
      <div className="folio-demo-turn" aria-live="polite" aria-atomic="true">
        <p className="folio-demo-question">{selected.question}</p>
        <p className="folio-demo-reply">{selected.answer}</p>
      </div>
      <div className="folio-demo-prompts" aria-label="Sample questions" role="group">
        {cedarClinicExamples.map(({ question }, index) => {
          const Icon = icons[index]
          return <button key={question} type="button" aria-pressed={choice === index} onClick={() => setChoice(index)}>
            <Icon size={15} aria-hidden="true" />{question}
          </button>
        })}
      </div>
    </div>
    <p className="folio-demo-branding">Powered by Folio</p>
  </section>
}
