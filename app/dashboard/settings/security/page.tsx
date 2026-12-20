import {notFound} from 'next/navigation'
import {ownedEnabled} from '@/lib/auth-mode'
import {OwnedSecurity} from '@/components/auth/owned-security'
export const metadata={title:'Account security · Folio'}
export default function Page(){if(!ownedEnabled)notFound();return <OwnedSecurity/>}
