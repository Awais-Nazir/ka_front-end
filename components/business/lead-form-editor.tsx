'use client'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LeadFields } from '@/components/hosted/lead-fields'
import type { FieldMode,LeadForm,LeadQuestion } from '@/lib/lead-forms'

function QuestionEditor({question,onChange,onRemove}:{question:LeadQuestion;onChange:(value:LeadQuestion)=>void;onRemove:()=>void}){
 const id=useId()
 const [options,setOptions]=useState(question.options.join('\n'))
 return <fieldset className="border-t border-border pt-5 space-y-3">
 <legend className="px-1 text-sm font-medium">Business question</legend>
 <div><Label htmlFor={id+'-label'}>Question label</Label><Input id={id+'-label'} value={question.label} onChange={e=>onChange({...question,label:e.target.value})} minLength={2} maxLength={80} required placeholder="Which course interests you?"/></div>
 <div><Label htmlFor={id+'-kind'}>Answer format</Label><select id={id+'-kind'} value={question.kind} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" onChange={e=>onChange({...question,kind:e.target.value as LeadQuestion['kind'],options:e.target.value==='text'?[]:options.split('\n').map(s=>s.trim()).filter(Boolean)})}><option value="text">Short text (200 characters)</option><option value="choice">Dropdown</option></select></div>
 {question.kind==='choice'&&<div><Label htmlFor={id+'-options'}>Options, one per line (up to 8)</Label><Textarea id={id+'-options'} value={options} maxLength={647} required onChange={e=>{setOptions(e.target.value);onChange({...question,options:e.target.value.split('\n').map(s=>s.trim()).filter(Boolean)})}}/><p className="text-xs text-muted-foreground">Each option can contain up to 80 characters.</p></div>}
 <label className="flex gap-2 text-sm items-center"><input type="checkbox" checked={question.required} onChange={e=>onChange({...question,required:e.target.checked})}/>Required answer</label>
 <Button type="button" size="sm" variant="ghost" onClick={onRemove}>Remove question</Button>
 </fieldset>
}

export function LeadFormEditor({value,onChange}:{value:LeadForm;onChange:(value:LeadForm)=>void}){
 const id=useId()
 return <div className="capture-editor-layout"><fieldset className="space-y-5 min-w-0">
 <legend className="text-lg font-medium">Request form</legend>
 <p className="text-sm text-muted-foreground">Ask only for what your team needs. Keep email or phone available.</p>
 <div><Label htmlFor={id+'-heading'}>Form heading and button label</Label><Input id={id+'-heading'} minLength={2} maxLength={100} required value={value.heading} onChange={e=>onChange({...value,heading:e.target.value})}/></div>
 <div className="grid gap-3 sm:grid-cols-2">{(['name','email','phone','message'] as const).map(key=><div key={key}><Label htmlFor={id+'-'+key} className="capitalize">{key}</Label><select id={id+'-'+key} value={value[key]} onChange={e=>onChange({...value,[key]:e.target.value as FieldMode})} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="hidden">Do not ask</option><option value="optional">Optional</option><option value="required">Required</option></select></div>)}</div>
 {value.email==='hidden'&&value.phone==='hidden'&&<p role="alert" className="text-sm text-destructive">Keep email or phone available before saving.</p>}
 <div className="space-y-3"><h3 className="text-sm font-medium">Business questions · {value.questions.length}/3</h3>
 <p className="text-xs text-muted-foreground">For example, course interest or preferred callback time. Do not request passwords, CNIC, health records or financial details. These answers are shared with you, not with the AI.</p>
 {value.questions.map((question,index)=><QuestionEditor key={question.id} question={question} onChange={next=>onChange({...value,questions:value.questions.map((q,i)=>i===index?next:q)})} onRemove={()=>onChange({...value,questions:value.questions.filter((_,i)=>i!==index)})}/>)}
 <Button type="button" size="sm" variant="outline" disabled={value.questions.length>=3} onClick={()=>onChange({...value,questions:[...value.questions,{id:crypto.randomUUID(),label:'',kind:'text',required:false,options:[]}]})}>Add a business question</Button>
 </div>
 <div><Label htmlFor={id+'-confirmation'}>Confirmation message</Label><Textarea id={id+'-confirmation'} minLength={2} maxLength={250} required value={value.confirmation} onChange={e=>onChange({...value,confirmation:e.target.value})}/><p className="text-xs text-muted-foreground">Do not promise a response time your business cannot meet. Visitors also see that response time is not guaranteed.</p></div>
 </fieldset><aside className="capture-form-preview" aria-label="Visitor form preview"><p className="workspace-caption">LIVE PREVIEW · UNSAVED</p><h3 className="text-xl font-medium mt-4 mb-5" dir="auto">{value.heading||'Your request heading'}</h3><LeadFields form={value} id={id+'-preview'} disabled/><label className="mt-5 flex items-start gap-2 text-sm"><input type="checkbox" disabled/><span>I agree to share these details with this business so it can contact me about this request.</span></label><Button type="button" disabled className="mt-5">Send request</Button><p className="workspace-caption mt-4">Preview only. No inquiry is submitted.</p></aside></div>
}
