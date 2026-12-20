import {cookies} from 'next/headers'
import {notFound,redirect} from 'next/navigation'
import {MfaSecurityTest} from '@/components/auth/mfa-security-test'
import {callPreview,previewConfig,proofFor,validToken} from '@/lib/owned-auth-server'
import type {MfaState} from '@/lib/mfa-types'
export const dynamic='force-dynamic'
export const metadata={title:'Two-step verification · Folio',robots:{index:false,follow:false}}
export default async function SecurityTestPage(){
  const config=previewConfig();if(!config)notFound()
  const jar=await cookies(),token=jar.get(config.session)?.value
  if(!validToken(token,'fs'))redirect('/auth/google-test')
  const result=await callPreview(config,{action:'status',credential:token},'mfa')
  if(result?.ok!==true||!result.state)redirect('/auth/google-test')
  return <MfaSecurityTest initial={result.state as MfaState} initialProof={proofFor(token!)} googleProof={jar.get(config.csrf)?.value||''}/>
}
