import {cookies} from 'next/headers'
import {notFound,redirect} from 'next/navigation'
import {MfaVerifyTest} from '@/components/auth/mfa-verify-test'
import {callPreview,previewConfig,validToken} from '@/lib/owned-auth-server'
import type {MfaChallenge} from '@/lib/mfa-types'
export const dynamic='force-dynamic'
export const metadata={title:'Verify sign-in Â· Folio',robots:{index:false,follow:false}}
export default async function VerifyPage(){
  const config=previewConfig();if(!config?.product)notFound()
  const jar=await cookies(),token=jar.get(config.challenge)?.value,proof=jar.get(config.csrf)?.value
  if(!validToken(token,'ft')||!proof)redirect('/auth/login?result=request_failed')
  const result=await callPreview(config,{action:'challenge',credential:token},'mfa')
  if(result?.ok!==true||!result.challenge)redirect('/auth/login?result=request_failed')
  return <MfaVerifyTest challenge={result.challenge as MfaChallenge} proof={proof} product/>
}
