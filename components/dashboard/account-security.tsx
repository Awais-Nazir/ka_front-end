'use client'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { clerkEnabled, ownedEnabled } from '@/lib/auth-mode'

const ClerkSecurity = dynamic(() => import('./clerk-security'))

export function AccountSecurity(){return ownedEnabled?<section className="border-t border-border py-6"><h2 className="text-lg font-medium">Account security</h2><Button asChild variant="outline" className="mt-4"><Link href="/dashboard/settings/security">Manage account security</Link></Button></section>:clerkEnabled?<ClerkSecurity/>:null}
