import Link from 'next/link'
import { Globe2, Inbox, Link2 } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'

const links = [
  { view: 'setup', label: 'Setup & link', href: '/dashboard/chatbot', icon: Link2 },
  { view: 'website', label: 'Website', href: '/dashboard/chatbot/website', icon: Globe2 },
  { view: 'questions', label: 'Questions', href: '/dashboard/chatbot/questions', icon: Inbox },
] as const

export function ChatbotHeader({ view }: { view: typeof links[number]['view'] }) {
  return <>
    <PageHeader title="Visitor chatbot" description={
      view === 'website' ? 'Add a chat button to the website your visitors already use.'
        : view === 'questions' ? 'See what visitors ask and spot questions your documents don’t cover.'
          : 'Choose what visitors can ask about, try the answers, and share your chat.'
    }/>
    <nav aria-label="Visitor chatbot pages" className="flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1.5 sm:w-fit">
      {links.map(({ view: item, label, href, icon: Icon }) => (
        <Link key={href} href={href} aria-current={item === view ? 'page' : undefined}
          className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm whitespace-nowrap hover:bg-muted aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-secondary-foreground sm:px-4">
          <Icon size={15} aria-hidden="true" />{label}
        </Link>
      ))}
    </nav>
  </>
}
