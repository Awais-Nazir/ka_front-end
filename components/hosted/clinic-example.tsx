'use client'

import { useState } from 'react'
import { CalendarClock, FileText, MapPin, MessageCircle, Timer } from 'lucide-react'

const examples = [
  { question: 'When is the clinic open?', answer: 'Cedar Clinic is open Monday through Saturday, 9 am to 6 pm. It is closed on Sundays.', icon: Timer },
  { question: 'How do I book?', answer: 'Call reception or send the clinic a WhatsApp message to book. Walk-in appointments are unavailable.', icon: CalendarClock },
  { question: 'Where is the clinic?', answer: 'Cedar Clinic is on the second floor at 12 Olive Road. Use the blue gate and take the lift.', icon: MapPin },
]

export function ClinicExample() {
  const [choice, setChoice] = useState(0)
  const selected = examples[choice]
  return <section id="clinic-example" className="chat-example min-w-0 rounded-2xl border border-border bg-card shadow-sm" aria-label="Fictional Cedar Clinic chat example" tabIndex={-1}>
    <div className="flex items-center gap-3 border-b border-border bg-primary/6 px-4 py-4 sm:px-6">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
        <MessageCircle size={20} aria-hidden="true" />
      </span>
      <div>
        <p className="font-semibold">Cedar Clinic</p>
        <p className="text-sm text-muted-foreground">Example chat · Choose a question below</p>
      </div>
    </div>
    <div className="space-y-4 px-4 py-4 sm:px-6">
      <p className="w-fit rounded-xl rounded-tl-sm bg-muted px-4 py-3 text-sm">Hi! Ask me about hours, booking, or directions.</p>
      <div className="min-h-36 space-y-3" aria-live="polite">
        <p className="ml-auto w-fit rounded-xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-white">{selected.question}</p>
        <div className="max-w-[92%] space-y-3 rounded-xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">
          <p>{selected.answer}</p>
          <p className="flex items-center gap-2 border-t border-border pt-2 text-xs text-muted-foreground"><FileText size={14} aria-hidden="true" />Clinic FAQs.pdf · page 1</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Sample questions" role="group">
        {examples.map(({ question, icon: Icon }, index) => <button key={question} type="button"
          aria-pressed={choice === index} onClick={() => setChoice(index)}
          className="flex min-h-10 items-center gap-2 rounded-full border border-border px-3 py-2 text-left text-sm hover:border-primary aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground">
          <Icon size={15} aria-hidden="true" />{question}
        </button>)}
      </div>
    </div>
    <p className="border-t border-border px-5 py-3 text-center text-xs text-muted-foreground">Powered by Folio</p>
  </section>
}
