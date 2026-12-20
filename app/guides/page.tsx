import Link from 'next/link'
import { GuideShell } from '@/components/marketing/guide-page'
import { admissionsGuide, pdfGuide } from '@/lib/folio-guides'
import { folioPageMetadata, publicPaths } from '@/lib/folio-seo'

const description = 'Practical guides for answering customer questions from business documents, setting up an admissions FAQ, and installing your website chatbot.'

export const metadata = folioPageMetadata({
  path: publicPaths.guides,
  title: 'Website Chatbot Guides | Folio',
  description,
})

export default function GuidesPage() {
  return <GuideShell title="Folio guides">
    <p className="max-w-prose text-lg">Prepare your FAQ, test how your chatbot answers, and choose where customers can use it.</p>
    <ul className="grid gap-4">
      {[pdfGuide, admissionsGuide, {
        path: publicPaths.widgetInstall,
        title: 'Install the Folio website widget',
        description: 'Find the instructions for your website builder, then verify that the chat button works on your published site.',
      }].map(({ path, title, description }) => <li key={path} className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2><Link href={path} className="underline-offset-4">{title}</Link></h2>
        <p>{description}</p>
      </li>)}
    </ul>
  </GuideShell>
}
