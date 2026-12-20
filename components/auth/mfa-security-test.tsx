'use client'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {Copy,Download,KeyRound,Mail,ShieldCheck} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Dialog,DialogContent,DialogDescription,DialogHeader,DialogTitle} from '@/components/ui/dialog'
import {MfaCodeInput} from './mfa-code-input'
import type {MfaResult,MfaState} from '@/lib/mfa-types'

type Panel='totp'|'email'|'codes'|'disable_totp'|'disable_email'|'regenerate'|null
export function MfaSecurityTest({initial,initialProof,googleProof,product=false}:{initial:MfaState;initialProof:string;googleProof:string;product?:boolean}) {
  const trigger=useRef<HTMLButtonElement|null>(null)
  const [ready,setReady]=useState(false)
  useEffect(()=>setReady(true),[])
  const [state,setState]=useState(initial),[proof,setProof]=useState(initialProof)
  const [panel,setPanel]=useState<Panel>(null),[setup,setSetup]=useState<MfaResult|null>(null)
  const [code,setCode]=useState(''),[password,setPassword]=useState('')
  const [codes,setCodes]=useState<string[]|null>(null),[saved,setSaved]=useState(false)
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[signedOut,setSignedOut]=useState(false)
  const [resendSeconds,setResendSeconds]=useState(0)
  useEffect(()=>{const tick=()=>setResendSeconds(Math.max(0,Math.ceil((Date.parse(setup?.resend_at||'')-Date.now())/1000))||0);tick();const id=setInterval(tick,1000);return()=>clearInterval(id)},[setup?.resend_at])
  async function request(action:string,method?:string,value?:string) {
    if(busy)return
    setBusy(true);setMessage('')
    try {
      const response=await fetch('/api/auth/mfa',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,proof,...(method?{method}:{}),code:value??code,password:password||null})})
      const result=await response.json() as MfaResult
      if(!result.ok) {setCode('');setMessage('Verification failed or sign-in is no longer recent. Check your details, or sign out and sign in again.');return}
      setPassword('')
      if(result.proof){setProof(result.proof);window.dispatchEvent(new Event('folio-auth-changed'))}
      if(action.startsWith('begin_')) {
        setSetup(result)
        if(result.delivery==='failed')setMessage('Email delivery failed. You can cancel and try again later.')
      } else if(action==='resend_setup') {
        setSetup(old=>old?({...old,delivery:result.delivery,resend_at:result.resend_at}):old);setCode('');setMessage(result.delivery==='sent'?'Code sent. Check your email.':'Email delivery is pending or failed. Try another method if needed.')
      } else if(action==='confirm') {
        setSetup(null);setCode('')
        setState(old=>({...old,totp_enabled:method==='totp'||old.totp_enabled,email_enabled:method==='email'||old.email_enabled,
          recovery_remaining:result.recovery_codes?10:old.recovery_remaining}))
        if(result.recovery_codes) {setCodes(result.recovery_codes);setSaved(false);setPanel('codes')}
        else {setPanel(null);setMessage('Verification method enabled. Your existing recovery codes still work.')}
      } else if(action==='regenerate') {
        setCodes(result.recovery_codes||[]);setSaved(false);setPanel('codes');setSignedOut(true)
      } else if(action==='disable') {setPanel(null);setSignedOut(true);setMessage('Verification method removed. Sign in again to continue.')}
      else if(action==='cancel') {setPanel(null);setSetup(null);setCode('')}
    } catch {setMessage('Connection interrupted. Please try again.')} finally {setBusy(false)}
  }
  function open(next:Panel) {setPanel(next);setCode('');setPassword('');setSetup(null);setMessage('')}
  function download() {
    const blob=new Blob(['Folio recovery codes\nKeep these private. Each code works once.\n\n'+(codes||[]).join('\n')],{type:'text/plain'})
    const url=URL.createObjectURL(blob),anchor=document.createElement('a')
    anchor.href=url;anchor.download='folio-recovery-codes.txt';anchor.click();URL.revokeObjectURL(url)
  }
  const title=panel==='codes'?'Save your recovery codes':panel==='totp'?'Set up authenticator app':panel==='email'?'Set up email verification':panel==='regenerate'?'Replace recovery codes':'Remove verification method'
  return <section className="space-y-7 py-8">
    <div className="space-y-3">{!product&&<Link href="/auth/google-test" className="text-sm underline">Back to Google test</Link>}
      <h2 className="text-2xl font-semibold tracking-tight">Two-step verification</h2>
      <p className="text-muted-foreground">Add another step after Google or password sign-in.</p></div>
    {message&&panel===null&&<p role="status" className="text-sm leading-relaxed">{message}</p>}
    {signedOut?<div className="space-y-3"><p>Sign in again to continue.</p><Button asChild><Link href={product?"/auth/login":"/auth/google-test"}>Go to sign in</Link></Button></div>:<>
      <div className="divide-y border-y">
        {[{method:'totp',name:'Authenticator app',description:'Recommended. Works without email or a mobile signal.',enabled:state.totp_enabled,Icon:ShieldCheck},
          {method:'email',name:'Email codes',description:`Send codes to ${state.masked_email}. Email is a weaker alternative.`,enabled:state.email_enabled,Icon:Mail}].map(item=><div className="flex items-start gap-3 py-5" key={item.method}>
          <item.Icon className="mt-1 size-5 shrink-0" aria-hidden="true"/><div className="min-w-0 grow"><h2 className="font-medium">{item.name}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p><p className="mt-1 text-sm">{item.enabled?'Enabled':'Not enabled'}</p></div>
          <Button variant="outline" disabled={!ready||busy||item.method==='email'&&!state.email_available&&!item.enabled}
            onClick={event=>{trigger.current=event.currentTarget;open((item.enabled?'disable_'+item.method:item.method) as Panel)}}>{item.enabled?'Remove':'Set up'}</Button>
        </div>)}
      </div>
      {!state.email_available&&<p className="text-sm text-muted-foreground">Email verification is temporarily unavailable.</p>}
      <div className="space-y-3"><div className="flex items-center gap-2"><KeyRound className="size-5" aria-hidden="true"/><h2 className="font-medium">Recovery codes</h2></div>
        <p className="text-sm text-muted-foreground">{state.totp_enabled||state.email_enabled?`${state.recovery_remaining} unused codes. Store them somewhere private.`:'Your first verification method creates ten single-use recovery codes.'}</p>
        {(state.totp_enabled||state.email_enabled)&&<Button variant="outline" disabled={!ready||busy} onClick={event=>{trigger.current=event.currentTarget;open('regenerate')}}>Replace recovery codes</Button>}
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">Security changes require a recent sign-in and end other sessions. {state.password_required?'Your current password is also required.':'Google-only accounts can verify through a fresh Google sign-in.'}</p>
    </>}
    {!signedOut&&!product&&<form action="/api/auth/google/start" method="post"><input type="hidden" name="proof" value={googleProof}/><Button type="submit" variant="ghost">Verify Google again</Button></form>}
    <Dialog open={panel!==null} onOpenChange={isOpen=>{if(!isOpen&&!busy&&(panel!=='codes'||saved)){if(panel==='codes'){setCodes(null);setPanel(null)}else void request('cancel')}}}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto" showCloseButton={panel!=='codes'||saved} onCloseAutoFocus={event=>{event.preventDefault();trigger.current?.focus()}} onEscapeKeyDown={event=>{if(panel==='codes'&&!saved)event.preventDefault()}} onInteractOutside={event=>{if(panel==='codes'&&!saved)event.preventDefault()}}>
        <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{panel==='codes'?'These codes are shown only now. Each works once.':panel==='totp'?'Scan the QR code or enter the setup key in your authenticator app.':panel==='email'?'Confirm a code from your account email before enabling this method.':'This action ends your current session. Sign in again afterwards.'}</DialogDescription></DialogHeader>
        {panel==='codes'?<div className="space-y-4">
          <ul className="space-y-1 rounded border p-3 font-mono text-xs sm:text-sm">{codes?.map(item=><li className="break-all" key={item}>{item}</li>)}</ul>
          <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>{void navigator.clipboard.writeText((codes||[]).join('\n')).then(()=>setMessage('Recovery codes copied.')).catch(()=>setMessage('Copy unavailable. Use Download instead.'))}}><Copy aria-hidden="true"/>Copy codes</Button><Button variant="outline" onClick={download}><Download aria-hidden="true"/>Download</Button></div>
          <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={saved} onChange={event=>setSaved(event.target.checked)}/>I have saved these codes</label>
          <Button className="w-full" disabled={!saved} onClick={()=>{setCodes(null);setPanel(null)}}>Done</Button>
        </div>:<form className="space-y-4" aria-busy={busy} onSubmit={event=>{event.preventDefault();void request(setup?'confirm':panel==='totp'?'begin_totp':panel==='email'?'begin_email':panel==='regenerate'?'regenerate':'disable',panel?.includes('email')?'email':'totp')}}>
          {setup?<>
            {setup.qr&&<div className="space-y-3">
              {/* A local data URI contains a private TOTP seed; never proxy this image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={setup.qr} alt="Authenticator app setup QR code" className="mx-auto h-56 w-56 max-w-full bg-white"/>
              <div className="space-y-2"><p className="text-sm font-medium">Manual setup key</p><code className="block break-all rounded border p-2 text-sm">{setup.secret}</code><Button type="button" variant="outline" onClick={()=>{void navigator.clipboard.writeText(setup.secret||'')}}><Copy aria-hidden="true"/>Copy setup key</Button></div>
            </div>}
            {panel==='email'&&<p className="text-sm">{setup.delivery==='sent'?'Code sent. Check your email.':setup.delivery==='failed'?'Email could not be delivered. Cancel and try again later.':'Code queued for delivery.'}</p>}
            {panel==='email'&&<Button type="button" variant="outline" disabled={busy||resendSeconds>0} onClick={()=>void request('resend_setup','email')}>{resendSeconds>0?`Send again in ${resendSeconds}s`:'Send code again'}</Button>}
            <MfaCodeInput value={code} onChange={setCode} onComplete={value=>void request('confirm',panel==='email'?'email':'totp',value)} disabled={busy}/>
          </>:state.password_required?<div className="space-y-2"><label htmlFor="current-password" className="text-sm">Current password</label><Input id="current-password" type="password" autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} required/></div>:null}
          <Button type="submit" className="w-full" disabled={busy||(!!setup&&code.length!==6)}>{busy?'Verifying…':setup?'Confirm and enable':panel==='totp'?'Create setup key':panel==='email'?'Send verification code':panel==='regenerate'?'Replace codes':'Remove method'}</Button>
        </form>}
        {message&&panel!==null&&<p role="status" className="text-sm leading-relaxed">{message}</p>}
      </DialogContent>
    </Dialog>
  </section>
}
