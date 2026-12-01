import Link from 'next/link'
import { Globe2, Inbox, Link2 } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'

const links = [
  { view: 'setup', label: 'Shareable link', href: '/dashboard/chatbot', icon: Link2 },
  { view: 'website', label: 'Website', href: '/dashboard/chatbot/website', icon: Globe2 },
  { view: 'questions', label: 'Questions', href: '/dashboard/chatbot/questions', icon: Inbox },
] as const

export function ChatbotHeader({ view }: { view: typeof links[number]['view'] }) {
  return <>
    <PageHeader title="Visitor chatbot" description={
      view === 'website' ? 'Add a chat button to the website your visitors already use.'
        : view === 'questions' ? 'See what visitors ask and spot questions your documents don’t cover.'
          : 'Publish a link or add your chat to your website. You choose which documents visitors can ask about.'
    }/>
    <nav aria-label="Visitor chatbot pages" className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1 sm:flex sm:w-fit sm:p-1.5">
      {links.map(({ view: item, label, href, icon: Icon }) => (
        <Link key={href} href={href} aria-current={item === view ? 'page' : undefined}
          className="folio-workspace-tab flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-md px-1.5 py-1 text-center text-sm leading-tight hover:bg-secondary active:bg-[var(--selection-pressed)] aria-[current=page]:bg-secondary aria-[current=page]:font-bold sm:px-4">
          <Icon size={15} className="hidden shrink-0 min-[390px]:block" aria-hidden="true" />{label}
        </Link>
      ))}
    </nav>
  </>
}
