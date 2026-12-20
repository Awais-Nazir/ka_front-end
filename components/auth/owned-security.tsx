'use client'
import {readOwnedSession} from '@/lib/owned-browser'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {MfaSecurityTest} from './mfa-security-test'
import type {MfaState} from '@/lib/mfa-types'
type Account={proof:string;googleProof:string;user:{email:string};password_set:boolean;google:{subject:string}[]}
export function OwnedSecurity(){
 const[account,setAccount]=useState<Account|null>(null),[mfa,setMfa]=useState<MfaState|null>(null),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const[password,setPassword]=useState(''),[current,setCurrent]=useState(''),[email,setEmail]=useState(''),[code,setCode]=useState(''),[changing,setChanging]=useState(false),[confirm,setConfirm]=useState('')
 const pending=useRef(false)
 useEffect(()=>{const update=()=>{void readOwnedSession().then(r=>r.json()).then(data=>{if(data.user)setAccount(data)})};window.addEventListener('folio-auth-changed',update);return()=>window.removeEventListener('folio-auth-changed',update)},[])
 useEffect(()=>{let live=true;void(async()=>{try{
  const response=await readOwnedSession();const data=await response.json();if(!response.ok)throw Error();if(!data.user){window.location.assign('/auth/login');return}
  const status=await fetch('/api/auth/mfa',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'status',proof:data.proof})}).then(r=>r.json())
  if(live){setAccount(data);if(status.ok)setMfa(status.state);else setMessage('Unable to load verification settings. Reload to retry.')}
 }catch{if(live)setMessage('Unable to connect. Reload to retry.')}})();return()=>{live=false}},[])
 async function action(name:string,extra:Record<string,unknown>={}){
  if(pending.current||!account)return;pending.current=true;setBusy(true);setMessage('')
  try{
   const response=await fetch('/api/auth/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:name,proof:account.proof,current_password:current,...extra})});const data=await response.json()
   if(!response.ok||!data.ok){setMessage('Verification failed. Check your password, or sign in again before changing security settings.');return}
   if(data.status==='signed_out'){const bus=new BroadcastChannel('folio-auth');bus.postMessage('changed');bus.close();window.location.assign('/auth/login');return}
   if(name==='email_change_start'){setChanging(true);setMessage('If the new address is available, a verification code will arrive shortly.')}
  }catch{setMessage('Connection interrupted. Please try again.')}finally{pending.current=false;setBusy(false)}
 }
 if(!account)return <p role="status">{message||'Loading account security…'}</p>
 return <div className="workspace-page max-w-2xl pb-12">
  <div><Link href="/dashboard/settings" className="text-sm underline">Back to settings</Link><h1 className="mt-4 text-3xl font-semibold">Account security</h1><p className="mt-2 text-muted-foreground">{account.user.email}</p></div>
  <p className="text-sm text-muted-foreground">Security changes require a sign-in from the last five minutes. <Link className="underline" href="/auth/login?reauth=1">Sign in again</Link></p>
  {message&&<p role="status">{message}</p>}
  {account.password_set&&<div className="space-y-2"><label htmlFor="current-password">Current password for security changes</label><Input id="current-password" autoComplete="current-password" type="password" value={current} onChange={e=>setCurrent(e.target.value)} maxLength={128}/></div>}
  <section className="space-y-4 border-t pt-6"><h2 className="text-xl font-semibold">{account.password_set?'Change password':'Add a password'}</h2><form className="space-y-3" onSubmit={e=>{e.preventDefault();void action('password_change',{password})}}><label htmlFor="security-password">New password</label><Input id="security-password" type="password" autoComplete="new-password" minLength={15} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)}/><p className="text-sm text-muted-foreground">At least 15 characters. Saving signs you out on all devices.</p><Button disabled={busy} type="submit">Save password</Button></form></section>
  <section className="space-y-4 border-t pt-6"><h2 className="text-xl font-semibold">Email address</h2><form className="space-y-3" onSubmit={e=>{e.preventDefault();void action(changing?'email_change_confirm':'email_change_start',changing?{code}:{email})}}>
   {changing?<><label htmlFor="email-code">Code from the new email</label><Input id="email-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} required/></>:<><label htmlFor="new-email">New email</label><Input id="new-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={320}/></>}
   <Button type="submit" variant="outline" disabled={busy}>{changing?'Confirm email':'Verify new email'}</Button></form></section>
  <section className="space-y-4 border-t pt-6"><h2 className="text-xl font-semibold">Google sign-in</h2>{account.google.length?<><p className="text-sm text-muted-foreground">Google is connected. Removing it requires another usable sign-in method.</p>{account.google.map(identity=><Button key={identity.subject} variant="outline" disabled={busy} onClick={()=>void action('google_unlink',{subject:identity.subject})}>Disconnect Google</Button>)}</>:<form action="/api/auth/google/link" method="post"><input type="hidden" name="proof" value={account.proof}/><Button variant="outline" type="submit">Connect Google</Button></form>}</section>
  {mfa&&<MfaSecurityTest initial={mfa} initialProof={account.proof} googleProof={account.googleProof} product/>}
  <section className="space-y-4 border-t pt-6"><h2 className="text-xl font-semibold">Signed-in devices</h2><Button variant="outline" disabled={busy} onClick={()=>void action('logout_all')}>Sign out on all devices</Button></section>
  <section className="space-y-4 border-t pt-6"><h2 className="text-xl font-semibold">Delete account</h2><p className="text-sm text-muted-foreground">This permanently removes your workspace, documents and conversations. Type DELETE to continue.</p><Input aria-label="Type DELETE to confirm account deletion" value={confirm} onChange={e=>setConfirm(e.target.value)}/><Button variant="destructive" disabled={busy||confirm!=='DELETE'} onClick={()=>void action('delete')}>Permanently delete account</Button></section>
 </div>
}
