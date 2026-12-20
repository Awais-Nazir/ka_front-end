import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { LeadForm } from '@/lib/lead-forms'

export function LeadFields({form,id,disabled=false}:{form:LeadForm;id:string;disabled?:boolean}) {
  const fields = [
    {key:'name',label:'Name',type:'text',max:100,auto:'name'},
    {key:'email',label:'Email',type:'email',max:255,auto:'email'},
    {key:'phone',label:'Phone',type:'tel',max:32,auto:'tel'},
    {key:'message',label:'Message',type:'text',max:500,auto:'off'},
  ] as const
  return <fieldset disabled={disabled} className="lead-fields space-y-3">
    <legend className="sr-only">Your request details</legend>
    {fields.map(field=>form[field.key]==='hidden'?null:<div key={field.key} className="space-y-1">
      <Label htmlFor={id+'-'+field.key}>{field.label}{form[field.key]==='required'?' (required)':' (optional)'}</Label>
      {field.key==='message'?<Textarea id={id+'-'+field.key} name={field.key} maxLength={field.max} required={form[field.key]==='required'} dir="auto"/>
      :<Input id={id+'-'+field.key} name={field.key} type={field.type} autoComplete={field.auto} maxLength={field.max} required={form[field.key]==='required'}/>}
    </div>)}
    <p className="text-xs text-muted-foreground">Provide at least one contact method requested above so the business can reach you.</p>
    {form.questions.map(question=><div key={question.id} className="space-y-1">
      <Label htmlFor={id+'-'+question.id}>{question.label}{question.required?' (required)':' (optional)'}</Label>
      {question.kind==='choice'?<select id={id+'-'+question.id} name={'answer-'+question.id} required={question.required} defaultValue="" className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base"><option value="">Choose an option</option>{question.options.map(option=><option key={option}>{option}</option>)}</select>
      :<Input id={id+'-'+question.id} name={'answer-'+question.id} maxLength={200} required={question.required} dir="auto"/>}
    </div>)}
  </fieldset>
}
