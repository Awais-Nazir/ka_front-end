'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LeadFormEditor } from './lead-form-editor'
import { defaultLeadForm,validateLeadForm,type LeadForm } from '@/lib/lead-forms'
import { Button } from '@/components/ui/button'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'

type Settings={lead_form:LeadForm;capture_leads:boolean;show_contacts:boolean;contacts:Record<string,string>}
export function FollowupSettings() {
 const api=useApiClient()
 const [version,setVersion]=useState(0)
 const [state,setState]=useState<Settings>()
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [saved,setSaved]=useState(false)
 useEffect(()=>{const controller=new AbortController();void api.get<Settings>('/business/follow-up',{signal:controller.signal,timeout:10000}).then(({data})=>setState({...data,lead_form:data.lead_form||defaultLeadForm})).catch(cause=>{if(!controller.signal.aborted)setError(handleApiError(cause).message)});return()=>controller.abort()},[api,version])
 async function save(event:React.FormEvent){event.preventDefault();if(busy||!state)return;const invalid=validateLeadForm(state.lead_form);if(invalid){setError(invalid);return}setBusy(true);setError('');setSaved(false);try{const {data}=await api.put<Settings>('/business/follow-up',state,{timeout:10000});setState(data);setSaved(true)}catch(cause){setError(handleApiError(cause).message)}finally{setBusy(false)}}
 return <section className="space-y-6">
 {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
 {!state?error?<Button variant="outline" onClick={()=>{setError('');setVersion(v=>v+1)}}>Retry settings</Button>:<p role="status">Loading follow-up settings…</p>:<form onSubmit={save} className="space-y-6"><fieldset disabled={busy} className="space-y-6">
 <label className="flex gap-3 items-start"><input type="checkbox" className="mt-1" checked={state.capture_leads} onChange={e=>{setSaved(false);setState({...state,capture_leads:e.target.checked})}}/><span className="text-sm"><strong className="block font-medium">Accept callback requests</strong>Each callback request shows its expiry date in Inquiries. No automatic email or live agent.</span></label>
 <label className="flex gap-3 items-start"><input type="checkbox" className="mt-1" checked={state.show_contacts} onChange={e=>{setSaved(false);setState({...state,show_contacts:e.target.checked})}}/><span className="text-sm"><strong className="block font-medium">Publish my business contact details</strong>Saving copies the email, phone and WhatsApp number from your business profile into the public chatbot.</span></label>
 <Link className="text-sm underline" href="/dashboard/settings/business">Review business contact details</Link>
 {!!Object.keys(state.contacts).length&&<p className="text-sm text-muted-foreground wrap-anywhere">Currently published: {Object.values(state.contacts).join(' · ')}</p>}
 <LeadFormEditor value={state.lead_form} onChange={form=>{setSaved(false);setState({...state,lead_form:form})}}/>
 <div><Button disabled={busy||(state.lead_form.email==='hidden'&&state.lead_form.phone==='hidden')} type="submit">{busy?'Saving…':'Save follow-up settings'}</Button></div>
 {saved&&<p role="status" className="text-sm">Follow-up settings saved.</p>}
 </fieldset></form>}</section>
}
