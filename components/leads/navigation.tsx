'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PageHeader } from '@/components/dashboard/page-header'
export function LeadsNavigation(){
 const path=usePathname()
 return <nav aria-label="Lead management" className="flex gap-2 border-b border-border">{[['Submitted details','/dashboard/leads'],['Form setup','/dashboard/leads/settings']].map(([label,href])=><Link key={href} href={href} aria-current={path===href?'page':undefined} className={'inline-flex min-h-11 items-center border-b-2 px-4 text-sm font-medium '+(path===href?'border-primary text-primary':'border-transparent text-muted-foreground hover:text-foreground')}>{label}</Link>)}</nav>
}

export function LeadsRouteFrame({children}:{children:React.ReactNode}) {
 const path=usePathname()
 if(path==='/dashboard/leads')return children
 return <div className="workspace-page"><PageHeader title="Inquiries"/><LeadsNavigation/>{children}</div>
}
