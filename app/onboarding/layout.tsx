import type { ReactNode } from 'react'
import { privatePageRobots } from '@/lib/folio-seo'

export const metadata = { robots: privatePageRobots }

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return children
}
