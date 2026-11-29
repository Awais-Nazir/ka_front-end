'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FileText, MessageCircle } from 'lucide-react'
import { cedarClinicExamples } from '@/lib/cedar-clinic-example'

const hours = cedarClinicExamples[0]

export function ClinicPdfExample() {
  const example = useRef<HTMLDivElement>(null)
  const [motion, setMotion] = useState<'waiting' | 'playing'>()

  useEffect(() => {
    const element = example.current
    if (!element || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setMotion('waiting')
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setMotion('playing')
      observer.disconnect()
    }, { threshold: .25 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <div ref={example} className="folio-proof" data-motion={motion}>
    <figure className="folio-proof-source">
      <figcaption><FileText size={17} aria-hidden="true" />Sample PDF</figcaption>
      <div className="folio-proof-paper">
        <h3>Cedar Clinic</h3>
        <dl>
          {cedarClinicExamples.map(example => <div key={example.topic}>
            <dt>{example.topic}</dt>
            <dd>{example === hours ? <mark>{example.answer}</mark> : example.answer}</dd>
          </div>)}
        </dl>
      </div>
      <a href="/cedar-clinic-example.pdf" className="folio-text-link">Open the sample PDF</a>
    </figure>
    <figure className="folio-proof-answer">
      <figcaption><MessageCircle size={17} aria-hidden="true" />Sample answer</figcaption>
      <div>
        <p className="folio-demo-question">{hours.question}</p>
        <p className="folio-demo-reply">
          <span className="sr-only">{hours.answer}</span>
          <span aria-hidden="true">{hours.answer.split(' ').map((word, index) => (
            <span key={index} style={{ '--proof-word': index } as CSSProperties}>{word}{' '}</span>
          ))}</span>
        </p>
      </div>
    </figure>
  </div>
}
