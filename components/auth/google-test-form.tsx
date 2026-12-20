'use client'

import { useState } from 'react'
import { LoaderCircle, LogIn, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function GoogleTestForm({ action, proof, signedIn }: {
  action: string; proof: string; signedIn: boolean
}) {
  const [pending, setPending] = useState(false)
  const Icon = pending ? LoaderCircle : signedIn ? LogOut : LogIn
  return <form method="post" action={action} onSubmit={() => setPending(true)} aria-busy={pending}>
    <input type="hidden" name="proof" value={proof} />
    <Button type="submit" disabled={pending} className="w-full">
      <Icon aria-hidden="true" className={pending ? 'animate-spin' : undefined} />
      {pending ? (signedIn ? 'Signing out…' : 'Connecting to Google…') : signedIn ? 'Sign out of test session' : 'Continue with Google'}
    </Button>
  </form>
}
