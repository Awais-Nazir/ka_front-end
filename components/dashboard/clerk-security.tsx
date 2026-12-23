'use client'
import { useClerk } from '@clerk/react'
import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ClerkSecurity(){
 const clerk=useClerk()
 return <section className="border-t border-border py-6"><h2 className="flex items-center gap-2 text-lg font-medium"><ShieldCheck size={19}/>Account security</h2><p className="mt-2 mb-4 text-sm text-muted-foreground">Manage your verified email, password and signed-in devices.</p><Button type="button" variant="outline" onClick={()=>clerk.openUserProfile()}>Manage account security</Button></section>
}
