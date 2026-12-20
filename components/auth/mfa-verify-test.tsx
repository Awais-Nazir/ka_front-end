'use client'
import {signedInDestination} from '@/lib/paid-plan-flow'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {MfaCodeInput} from './mfa-code-input'
import type {MfaChallenge,MfaMethod,MfaResult} from '@/lib/mfa-types'

export function MfaVerifyTest({challenge,proof,product=false}:{challenge:MfaChallenge;proof:string;product?:boolean}) {
  const router=useRouter()
  const [ready,setReady]=useState(false)
  useEffect(()=>setReady(true),[])
  const [method,setMethod]=useState<MfaMethod>(challenge.preferred)
  const [code,setCode]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
  const [resendAt,setResendAt]=useState(challenge.resend_at||''),[seconds,setSeconds]=useState(0)
  useEffect(()=>{const tick=()=>setSeconds(Math.max(0,Math.ceil((Date.parse(resendAt)-Date.now())/1000))||0);tick();const id=setInterval(tick,1000);return()=>clearInterval(id)},[resendAt])
  async function request(action:string,value?:string) {
    if(busy) return
    setBusy(true);setMessage('')
    try {
      const response=await fetch('/api/auth/mfa',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
        body:JSON.stringify({action,proof,method,code:value??code})})
      const result=await response.json() as MfaResult
      if(result.ok && action==='verify') {window.dispatchEvent(new Event('folio-auth-changed'));router.replace(product?signedInDestination():'/auth/google-test?result=success');router.refresh();return}
      if(action==='send_email' && result.ok) {
        setResendAt(result.resend_at||new Date(Date.now()+60000).toISOString())
        setMessage(result.delivery==='sent'?'Code sent. Check your email.':result.delivery==='failed'?'Email could not be delivered. Try another method.':'Code queued for delivery.')
      } else {setCode('');setMessage('Code invalid or expired. After five failures, wait 15 minutes and sign in again.')}
    } catch {setMessage('Connection interrupted. Please try again.')} finally {setBusy(false)}
  }
  return <section className="space-y-6 py-8">
    <div className="space-y-3"><h1 className="text-3xl font-semibold tracking-tight">Two-step verification</h1>
      <p className="text-muted-foreground">{method==='totp'?'Enter the code from your authenticator app.':method==='email'?`Enter the code sent to ${challenge.masked_email}.`:'Enter one of your saved recovery codes.'}</p></div>
    <form className="space-y-4" aria-busy={busy} onSubmit={event=>{event.preventDefault();void request('verify')}}>
      {method==='recovery'?<div className="space-y-2"><label htmlFor="recovery-code">Recovery code</label><Input id="recovery-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={!ready||busy}/></div>:
        <MfaCodeInput value={code} onChange={setCode} onComplete={value=>void request('verify',value)} disabled={!ready||busy}/>}
      <Button type="submit" className="w-full" disabled={!ready||busy||!code}>{busy?'Verifying…':'Verify and continue'}</Button>
    </form>
    {message&&<p role="status" className="text-sm leading-relaxed">{message}</p>}
    {method==='email'&&<Button variant="outline" disabled={!ready||busy||seconds>0} onClick={()=>void request('send_email')}>{seconds>0?`Send again in ${seconds}s`:'Send email code'}</Button>}
    <details><summary className="cursor-pointer text-sm underline underline-offset-4">Try another way</summary><div className="mt-3 flex flex-col items-start gap-2">
      {challenge.methods.filter(item=>item!==method).map(item=><Button key={item} variant="ghost" disabled={!ready||busy} onClick={()=>{
        setMethod(item);setCode('');setMessage('');if(item==='email')void request('send_email')
      }}>{item==='totp'?'Use authenticator app':item==='email'?`Email a code to ${challenge.masked_email}`:'Use a recovery code'}</Button>)}
    </div></details>
    <Link href={product?'/auth/login':'/auth/google-test'} className="text-sm underline">Back to sign in</Link>
  </section>
}
