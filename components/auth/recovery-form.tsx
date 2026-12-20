 'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {API_BASE_URL} from '@/lib/api'
import {useProductInfo} from '@/lib/product-info'
import {folioQuestionLink} from '@/lib/folio-contact'
import {Button} from '@/components/ui/button'
export function RecoveryForm({reset=false}:{reset?:boolean}){
 const info=useProductInfo();const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [token,setToken]=useState('');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');const [complete,setComplete]=useState(false)
 useEffect(()=>{if(reset){setToken(new URLSearchParams(window.location.hash.slice(1)).get('token')||'');window.history.replaceState(null,'',window.location.pathname)}},[reset])
 async function submit(event:React.FormEvent){event.preventDefault();setError('');setMessage('');if(reset&&password!==confirm){setError('Passwords do not match.');return}setBusy(true)
 try{const response=await fetch(`${API_BASE_URL}/auth/${reset?'reset-password':'forgot-password'}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(reset?{token,password}:{email})});const data=await response.json();if(!response.ok)throw Error(data.message || (Array.isArray(data.detail)?data.detail.map((d:{msg:string})=>d.msg).join(' '):'Could not complete the request.'));setMessage(data.message);if(reset)setComplete(true)}catch(e){setError(e instanceof Error?e.message:'Please try again.')}finally{setBusy(false)}}
 return <section className="w-full max-w-md rounded-lg border p-6 bg-card"><h1 className="text-3xl mb-3">{reset?'Choose a new password':'Recover your account'}</h1><p className="text-sm text-muted-foreground mb-5">{reset?'Reset links expire after 30 minutes and can be used once.':'Enter your account email to request a password reset link.'}</p>
 {!reset && info && !info.password_recovery_available ? <p role="status" className="text-sm">Email recovery is not configured on this deployment. <a className="underline" href={folioQuestionLink}>Email Awais for help</a>.</p> : !complete && <form onSubmit={submit} className="space-y-4">
 {reset?<><label className="block">New password<input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} className="block w-full border rounded p-3 mt-1"/></label><p className="text-xs">At least 8 characters, an uppercase letter, and a number.</p><label className="block">Confirm password<input type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} className="block w-full border rounded p-3 mt-1"/></label>{!token&&<p role="alert">This reset link is missing its token. <Link className="underline" href="/auth/forgot-password">Request a new reset link</Link>.</p>}</>:<label className="block">Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="block w-full border rounded p-3 mt-1"/></label>}
 <Button disabled={busy || (reset&&!token)} type="submit">{busy?'Please wait…':reset?'Update password':'Email reset link'}</Button></form>}
 {error&&<p role="alert" className="text-destructive mt-4">{error}</p>}{message&&<p role="status" className="mt-4">{message}</p>}<Link href="/auth/login" className="block mt-5 underline text-primary">Back to sign in</Link></section>
}
