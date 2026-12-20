import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductSystem } from './product-system'

export const metadata: Metadata = {
  title: 'Folio product foundations',
  robots: { index: false, follow: false },
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <ProductSystem />
}
