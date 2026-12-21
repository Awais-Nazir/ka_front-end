'use client'
import { usePathname } from 'next/navigation'

export function LeadsRouteFrame({children}:{children:React.ReactNode}) {
 const path=usePathname()
 if(path==='/dashboard/leads')return children
 return <div className="workspace-page">{children}</div>
}
