import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExperiencePrototype } from './prototype'

export const metadata: Metadata = {
  title: 'Folio · Experience preview',
  robots: { index: false, follow: false },
}

export default function PrototypePage() {
  if (process.env.NODE_ENV === 'production' && process.env.FOLIO_DESIGN_PREVIEW !== '1') notFound()
  return <ExperiencePrototype />
}
