import { UploadArea } from '@/components/documents/upload-area'
import { DocumentsTable } from '@/components/documents/documents-table'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { dashboardPage, PageHeader } from '@/components/dashboard/page-header'

export const metadata = {title: 'Document library · Folio'}
export default function DocumentsPage() {
  return <div className={dashboardPage}>
    <PageHeader title="Document library" description="Upload documents to ask questions privately or give your visitor chatbot information to answer from." />
    <UploadArea/>
    <section><h2 className="mb-4 text-xl font-medium">Your documents</h2><DocumentsTable/></section>
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
      <div>
        <h2 className="font-semibold">Use a document in your visitor chat</h2>
        <p className="mt-1 text-sm text-muted-foreground">Uploads start private. When a file is ready, you can choose to share it in your visitor chatbot.</p>
      </div>
      <Button variant="outline" asChild><Link href="/dashboard/chatbot">Set up visitor chatbot <ArrowRight aria-hidden="true"/></Link></Button>
    </section>
  </div>
}
