'use client'

import { useId, useState } from 'react'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LeadFields } from './lead-fields'
import { defaultLeadForm } from '@/lib/lead-forms'
import type { ChatProfile, FollowupAction } from '@/lib/hosted'

export function AnswerFeedback({send,session,questionId}:{send:FollowupAction;session:string;questionId:string}) {
  const [value,setValue]=useState<boolean>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function submit(helpful:boolean) {
    setBusy(true);setError('')
    try { await send('feedback',{session,question_id:questionId,helpful});setValue(helpful) }
    catch {setError('Feedback could not be saved. Please try again.')}
    finally {setBusy(false)}
  }
  return <div className="folio-feedback" role="group" aria-label="Was this answer helpful?">
    {[true,false].map(helpful => {
      const Icon = helpful ? ThumbsUp : ThumbsDown
      const label = helpful ? 'Helpful' : 'Not helpful'
      return <Button key={label} size="icon" variant={value===helpful?'secondary':'ghost'}
        aria-label={label} title={label} disabled={busy} aria-pressed={value===helpful}
        onClick={()=>void submit(helpful)}><Icon aria-hidden="true" /></Button>
    })}
    {value!==undefined&&<span role="status">Saved</span>}
    {error&&<p role="alert">{error}</p>}
  </div>
}

export function VisitorFollowup({profile,session,send,suggested}:{suggested:boolean;profile:ChatProfile;session:string;send:FollowupAction}) {
  const id=useId()
  const [open,setOpen]=useState(false)
  const [busy,setBusy]=useState(false)
  const [done,setDone]=useState(false)
  const [error,setError]=useState('')
  const contacts=profile.contacts
  const definition=profile.lead_form||defaultLeadForm
  if(!profile.capture_leads&&!contacts?.email&&!contacts?.phone&&!contacts?.whatsapp)return null
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(busy)return
    const form=new FormData(event.currentTarget)
    const name=String(form.get('name')||'').trim()
    const email=String(form.get('email')||'').trim()
    const phone=String(form.get('phone')||'').trim()
    if(definition.name==='required'&&!name){setError('Enter your name.');return}
    if(!email&&!phone){setError('Enter an email address or phone number so the business can reach you.');return}
    setBusy(true);setError('')
    try {
      await send('leads',{session,retention_days:profile.retention_days??7,form_revision:definition.revision,answers:Object.fromEntries(definition.questions.map(q=>[q.id,String(form.get('answer-'+q.id)||'').trim()])),name,email:email||null,phone:phone||null,message:String(form.get('message')||'').trim()||null,consent:form.get('consent')==='on'})
      setDone(true)
    } catch(cause){setError(cause instanceof Error?cause.message:'Could not send your request. Please try again.')}
    finally {setBusy(false)}
  }
  return <details hidden={!suggested} className="visitor-handoff space-y-3 text-sm">
    <summary className="cursor-pointer py-2 font-medium">Contact the team</summary>
    {!!contacts&&<div className="flex flex-wrap gap-3">
      {contacts.email&&<a className="underline" href={'mailto:'+contacts.email}>Email</a>}
      {contacts.phone&&<a className="underline" href={'tel:'+contacts.phone}>Call</a>}
      {contacts.whatsapp&&<a className="underline" href={'https://wa.me/'+contacts.whatsapp.replace(/\D/g,'')} target="_blank" rel="noreferrer">WhatsApp</a>}
    </div>}
    {profile.capture_leads&&(done?<p role="status">{definition.confirmation} A response time is not guaranteed.</p>:<>
      <Button size="sm" variant="outline" aria-expanded={open} type="button" disabled={busy} aria-controls={id} onClick={()=>setOpen(v=>!v)}>{definition.heading}</Button>
      <form hidden={!open} id={id} onSubmit={submit} className="space-y-3" aria-busy={busy} aria-describedby={id+'-privacy'}><fieldset disabled={busy} className="space-y-3">
        <p id={id+'-privacy'} className="text-xs text-muted-foreground">Your details go to this business, not the AI. Requests are retained for up to {profile.retention_days??7} days. Do not include sensitive information.</p>
        <LeadFields form={definition} id={id}/>
        <label className="flex items-start gap-2"><input type="checkbox" name="consent" required className="mt-1"/><span>I agree to share these details with this business so it can contact me about this request.</span></label>
        {error&&<p role="alert" className="text-destructive" id={id+'-error'}>{error}</p>}
        <Button size="sm" disabled={busy} type="submit">{busy?'Sending…':'Send request'}</Button>
      <Button type="button" variant="ghost" disabled={busy} onClick={()=>setOpen(false)}>Continue chatting</Button></fieldset></form>
    </>)}
  </details>
}
