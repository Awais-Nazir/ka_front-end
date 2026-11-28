import { dashboardPage } from '@/components/dashboard/page-header'
import { ChatbotHeader } from '@/components/hosted/chatbot-header'
import { QuestionsInbox } from '@/components/hosted/questions-inbox'

export const metadata = { title: 'Visitor questions · Folio' }

export default function QuestionsPage() {
  return <div className={dashboardPage}>
    <ChatbotHeader view="questions" />
    <QuestionsInbox />
  </div>
}
