import { publicPaths } from '@/lib/folio-seo'

export const pdfGuide = {
  path: publicPaths.pdfGuide,
  title: 'How to turn a PDF into a website chatbot',
  description: 'Prepare your business PDF, test what the chatbot answers, and publish it as a shareable link or website widget.',
} as const

export const admissionsGuide = {
  path: publicPaths.admissionsGuide,
  title: 'How to set up an admissions FAQ chatbot',
  description: 'Build a course FAQ for a training centre or academy, test where the chatbot should refer people to staff, and run a measurable pilot.',
} as const
