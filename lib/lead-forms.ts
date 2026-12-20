export type FieldMode = 'hidden' | 'optional' | 'required'
export type LeadQuestion = {id:string;label:string;kind:'text'|'choice';required:boolean;options:string[]}
export type LeadForm = {
 heading:string;confirmation:string;name:FieldMode;email:FieldMode;phone:FieldMode;message:FieldMode
 questions:LeadQuestion[];revision?:string
}
export const defaultLeadForm:LeadForm = {
 heading:'Request a callback',confirmation:'Your request was saved for the business.',
 name:'required',email:'optional',phone:'optional',message:'optional',questions:[],
}


export function validateLeadForm(form:LeadForm):string|null {
 if(form.email==='hidden'&&form.phone==='hidden')return 'Keep email or phone available.'
 if(form.heading.trim().length<2||form.heading.length>100)return 'Use a form heading between 2 and 100 characters.'
 if(form.confirmation.trim().length<2||form.confirmation.length>250)return 'Use a confirmation between 2 and 250 characters.'
 if(form.questions.length>3)return 'Use up to three business questions.'
 for(const q of form.questions){
  if(q.label.trim().length<2||q.label.length>80)return 'Give every business question a label between 2 and 80 characters.'
  if(q.kind==='choice'&&(q.options.length<1||q.options.length>8||q.options.some(o=>!o.trim()||o.length>80)||new Set(q.options.map(o=>o.trim().toLocaleLowerCase())).size!==q.options.length))return 'Dropdowns need 1–8 distinct options, up to 80 characters each.'
 }
 return null
}
