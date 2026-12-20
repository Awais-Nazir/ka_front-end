'use client'
import {paidPlanNames, selectedPaidPlan, planAuthHref, signedInDestination, type PaidPlan} from '@/lib/paid-plan-flow'
import {readOwnedSession} from '@/lib/owned-browser'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {MfaCodeInput} from './mfa-code-input'

type Mode='login'|'register'|'reset'
export function OwnedForm({mode='login'}:{mode?:Mode}){
 const router=useRouter(),pending=useRef(false)
 const[plan,setPlan]=useState<PaidPlan|null>(null)
 useEffect(()=>{setPlan(selectedPaidPlan())},[])
 const[proof,setProof]=useState(''),[email,setEmail]=useState(''),[name,setName]=useState(''),[password,setPassword]=useState(''),[code,setCode]=useState('')
 const[stage,setStage]=useState<'start'|'code'|'password'>('start'),[emailLogin,setEmailLogin]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[seconds,setSeconds]=useState(0)
 const purpose=mode==='register'?'signup':mode==='reset'?'password_reset':'email_login'
 const [connection,setConnection]=useState<'initial'|'waiting'|'failed'>('initial')
 useEffect(()=>{
   let live=true
   const waiting=setTimeout(()=>setConnection('waiting'),450)
   const timeout=setTimeout(()=>setConnection('failed'),10000)
   function clearTimers(){
     clearTimeout(waiting)
     clearTimeout(timeout)
   }
   readOwnedSession().then(response=>{
     if(!response.ok)throw Error()
     return response.json()
   }).then(data=>{
     if(!data.googleProof)throw Error()
     if(live)setProof(data.googleProof)
   }).catch(()=>{
     if(live)setConnection('failed')
   }).finally(clearTimers)
   const result=new URLSearchParams(window.location.search).get('result')
   if(result&&result!=='success')setMessage(result==='linked'?'Google connected. Sign in again to continue.':result==='email_verification_required'?'Verify this email by creating an account with email first, then connect Google from Security.':result==='link_required'?'An account already uses this email. Sign in first, then connect Google in Security.':'Sign-in was not completed. Please try again.')
   return()=>{live=false;clearTimers()}
 },[])
 useEffect(()=>{if(seconds<=0)return;const timer=setTimeout(()=>setSeconds(value=>Math.max(0,value-1)),1000);return()=>clearTimeout(timer)},[seconds])
 async function send(action:string,extra:Record<string,unknown>={}){
  if(pending.current)return
  pending.current=true;setBusy(true);setMessage('')
  try{
   const response=await fetch('/api/auth/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,proof,purpose,email,full_name:name,...extra})})
   const result=await response.json()
   if(!response.ok||!result.ok){setCode('');setMessage(result.error==='temporarily_unavailable'?'Sign-in is temporarily unavailable. Please retry.':'Could not verify. Check your details or sign in again.');return}
   if(result.status==='mfa_required'){router.push('/auth/verify');router.refresh();return}
   if(result.status==='signed_in'){
    window.dispatchEvent(new Event('folio-auth-changed'));const bus=new BroadcastChannel('folio-auth');bus.postMessage('changed');bus.close()
    router.replace(signedInDestination());router.refresh();return
   }
   if(result.status==='signed_out'){setPassword('');setStage('start');setMessage('Password saved. Sign in with your new password.');if(mode==='reset')router.push('/auth/login');return}
   if(result.status==='code_sent'){setStage('code');setSeconds(60);setMessage('If this address is eligible, a code will arrive shortly. Check spam too.');return}
   if(result.status==='verified'){setStage('password');setPassword('');setCode('')}
  }catch{setMessage('Connection interrupted. Please try again.')}finally{pending.current=false;setBusy(false)}
 }
 const title=stage==='code'?'Check your email':stage==='password'?mode==='register'?'Choose a password':'Set a new password':mode==='register'?'Create your Folio account':mode==='reset'?'Reset your password':'Welcome back'
 return <section className="space-y-6 py-8">
  <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
  {plan&&<p className="text-sm text-muted-foreground">Choosing {paidPlanNames[plan]} does not charge you or activate the plan. {mode==='register'?'New accounts start with a 14-day free trial. ':''}Review activation after signing in.</p>}
  {!proof&&<div role="status" className="text-sm text-muted-foreground empty:hidden">
    {connection==='waiting'&&'Connecting to Folio… The form will be ready shortly.'}
    {connection==='failed'&&<div className="flex flex-wrap items-center gap-2">
      <span>Couldn’t load the form. Check your connection.</span>
      <Button type="button" variant="outline" onClick={()=>window.location.reload()}>Try again</Button>
    </div>}
  </div>}
  {stage==='start'&&mode!=='reset'&&<><form action={"/api/auth/google/start"+(plan?"?plan="+plan:"")} method="post"><input type="hidden" name="proof" value={proof}/><Button type="submit" variant="outline" className="w-full" disabled={!proof||busy}>Continue with Google</Button></form><div className="flex items-center gap-3 text-sm text-muted-foreground"><span className="h-px flex-1 bg-border"/>or<span className="h-px flex-1 bg-border"/></div></>}
  <form className="space-y-4" aria-busy={busy} onSubmit={event=>{event.preventDefault();void send(stage==='code'?'verify':stage==='password'?mode==='register'?'signup_finish':'password_reset':mode==='register'?'signup_start':mode==='reset'?'reset_start':emailLogin?'email_start':'password_login',stage==='password'||mode==='login'&&!emailLogin?{password}:{code})}}>
   {stage==='start'?<>
    {mode==='register'&&<div className="space-y-2"><label htmlFor="auth-name">Your name</label><Input id="auth-name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} maxLength={255} required disabled={!proof||busy}/></div>}
    <div className="space-y-2"><label htmlFor="auth-email">Email</label><Input id="auth-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={320} required disabled={!proof||busy}/></div>
    {mode==='login'&&!emailLogin&&<div className="space-y-2"><label htmlFor="auth-password">Password</label><Input id="auth-password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} maxLength={128} required disabled={!proof||busy}/></div>}
   </>:stage==='code'?<><p className="text-sm text-muted-foreground">Enter the six-digit code sent to {email}.</p><MfaCodeInput value={code} onChange={setCode} onComplete={value=>void send("verify",{code:value})} disabled={!proof||busy}/></>:<div className="space-y-2"><label htmlFor="new-password">Password</label><Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} minLength={15} maxLength={128} required disabled={!proof||busy}/><p className="text-sm text-muted-foreground">Use at least 15 characters. A memorable phrase works well.</p></div>}
   <Button type="submit" className="w-full" disabled={!proof||busy||stage==='code'&&code.length!==6}>{busy?'Please wait…':stage==='password'?'Save password':stage==='code'?'Verify email':mode==='login'&&!emailLogin?'Sign in':'Continue'}</Button>
  </form>
  {message&&<p role="status" className="text-sm leading-relaxed">{message}</p>}
  {stage==='code'&&<div className="flex items-center justify-between gap-3"><Button variant="ghost" disabled={busy||seconds>0} onClick={()=>void send('resend')}>{seconds>0?`Send again in ${seconds}s`:'Send another code'}</Button><Button variant="ghost" disabled={!proof||busy} onClick={()=>{setStage('start');setCode('');setMessage('')}}>Change email</Button></div>}
  {stage==='password'&&mode==='register'&&<Button variant="ghost" className="w-full" disabled={!proof||busy} onClick={()=>void send('signup_finish',{defer_password:true})}>Set up a password later</Button>}
  {stage==='start'&&mode==='login'&&<div className="flex flex-wrap justify-between gap-3 text-sm"><Button variant="link" className="h-auto p-0" onClick={()=>{setEmailLogin(!emailLogin);setPassword('');setMessage('')}}>{emailLogin?'Use a password':'Email me a sign-in code'}</Button><Link href="/auth/forgot-password" className="underline underline-offset-4">Forgot password?</Link></div>}
  <p className="text-sm text-muted-foreground">{mode==='login'?<>New to Folio? <Link className="underline" href={planAuthHref("register",plan)}>Create an account</Link></>:<>Already have an account? <Link className="underline" href={planAuthHref("login",plan)}>Sign in</Link></>}</p>
 </section>
}
