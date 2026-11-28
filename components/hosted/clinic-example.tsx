'use client'

import { useState } from 'react'
import { CalendarClock, MapPin, MessageCircle, Timer } from 'lucide-react'

const examples = [
  { question: 'When is the clinic open?', answer: 'Cedar Clinic is open Monday through Saturday, 9 am to 6 pm. It is closed on Sundays.', icon: Timer },
  { question: 'How do I book?', answer: 'Call reception or send the clinic a WhatsApp message to book. Walk-in appointments are unavailable.', icon: CalendarClock },
  { question: 'Where is the clinic?', answer: 'Cedar Clinic is on the second floor at 12 Olive Road. Use the blue gate and take the lift.', icon: MapPin },
]

export function ClinicExample() {
  const [choice, setChoice] = useState(0)
  return <section id="clinic-example" className="site-wrap my-14" aria-labelledby="clinic-example-title">
    <div className="grid items-start gap-5 rounded-2xl border border-border bg-card p-5 sm:p-8 md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-3">
        <MessageCircle className="text-primary" aria-hidden="true" />
        <h2 id="clinic-example-title" className="text-2xl font-semibold">A chatbot for your clinic</h2>
        <p className="max-w-sm text-muted-foreground">Share one link on WhatsApp so visitors can find opening hours, directions, and booking information from your clinic’s published FAQs.</p>
        <p className="text-sm text-muted-foreground">Example from the fictional Cedar Clinic.</p>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {examples.map(({ question, icon: Icon }, index) => <button key={question} type="button"
            aria-pressed={choice === index} onClick={() => setChoice(index)}
            className="flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-sm aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground">
            <Icon size={15} aria-hidden="true" />{question}
          </button>)}
        </div>
        <p className="min-h-20 rounded-xl bg-muted p-4 text-sm leading-relaxed" aria-live="polite">
          {examples[choice].answer}
        </p>
      </div>
    </div>
  </section>
}
