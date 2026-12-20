import { dashboardPage } from '@/components/dashboard/page-header'
import { ChatbotHeader } from '@/components/hosted/chatbot-header'
import Link from 'next/link'
import { QuestionsInbox } from '@/components/hosted/questions-inbox'

export const metadata = { title: 'Visitor questions · Folio' }

export default function QuestionsPage() {
  return <div className={dashboardPage}>
    <ChatbotHeader view="questions" />
    <p className="text-sm text-muted-foreground">Looking for contact requests? <Link href="/dashboard/leads" className="underline">Open inquiries</Link>.</p>
    <QuestionsInbox />
  </div>
}
