"use client"
import { useState } from 'react'
import { WorkspaceFrame } from '@/components/dashboard/shell'
import { InquiriesView,type Lead } from '@/components/leads/inquiries-view'
import { SystemScope,Select,Label } from '@/components/ui/system'
import './preview.css'

const examples:Lead[]=[
 {id:'example-ayesha',name:'Ayesha Khan',email:'ayesha@example.com',message:'I am interested in the web development course. Could someone help me understand the class schedule?',created_at:'2026-12-13T07:30:00Z',consented_at:'2026-12-13T07:30:00Z',needs_follow_up:true,source_channel:'widget',source_origin:'https://example.com',answers:[{id:'course',label:'Course of interest',answer:'Web development'},{id:'schedule',label:'Preferred schedule',answer:'Evening classes'}]},
 {id:'example-hamza',name:'Hamza Ali',phone:'+92 300 1234567',message:'Can I join as a beginner? Please call me after 5 pm.',created_at:'2026-12-12T12:00:00Z',consented_at:'2026-12-12T12:00:00Z',needs_follow_up:true,source_channel:'hosted'},
 {id:'example-sara',name:'Sara Ahmed',email:'sara@example.com',message:'Thank you for explaining the admissions process.',created_at:'2026-12-11T08:15:00Z',consented_at:'2026-12-11T08:15:00Z',needs_follow_up:false,source_channel:null},
]
const longExample:Lead={...examples[0],id:'example-long',name:'A visitor with a longer business inquiry',email:'a.long.contact.address.for.testing@example.com',message:'\u0645\u062c\u06be\u06d2 \u06a9\u0648\u0631\u0633 \u06a9\u06d2 \u0628\u0627\u0631\u06d2 \u0645\u06cc\u06ba \u0645\u0632\u06cc\u062f \u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0686\u0627\u06c1\u06cc\u06d2\u06d4 Please help me choose an evening schedule.\n\n'+('This longer request checks that all of the information stays readable on narrow screens. ').repeat(6),answers:[{id:'long',label:'Additional information',answer:'https://example.com/'+('long-path-without-spaces-').repeat(12)}]}
export function InquiriesPreview(){
 const [scenario,setScenario]=useState('loaded');const [leads,setLeads]=useState(examples)
 const [filters,setFilters]=useState<Record<string,string|null>>({});const [notice,setNotice]=useState('')
 const [changing,setChanging]=useState(false);const [exporting,setExporting]=useState(false)
 const displayed=scenario==='empty'?[]:scenario==='long'?[longExample,...leads]:leads
 function update(values:Record<string,string|null>){setFilters(previous=>({...previous,...values}))}
 return <WorkspaceFrame path="/dashboard/leads" name="Awais Nazir" preview onSignOut={async()=>setNotice('Preview only. Your account remains signed in.')} banners={<SystemScope className="inquiry-review-tools"><Label htmlFor="inquiry-review-state">Design review</Label><Select id="inquiry-review-state" label="Preview state" value={scenario} onValueChange={value=>{setScenario(value);setFilters({});setLeads(examples)}} options={[{value:'loaded',label:'Loaded inquiries'},{value:'loading',label:'Loading'},{value:'empty',label:'Empty inbox'},{value:'error',label:'Load error'},{value:'long',label:'Long text & Urdu'},{value:'missing',label:'Expired inquiry'}]}/><p>Fictional records. No account changes or inquiry API requests.</p></SystemScope>}>
 <InquiriesView preview leads={scenario==='error'?[]:displayed} summary={{leads:displayed.length,leads_to_follow_up:displayed.filter(lead=>lead.needs_follow_up).length}} capture loading={scenario==='loading'} changing={changing} exporting={exporting} error={scenario==='error'?'Could not load inquiries. Please try again.':''} notice={notice} query={filters.q||''} status={filters.status||'all'} channel={filters.channel||'all'} selected={scenario==='missing'?'expired-example':filters.lead||null} onSummaryRetry={()=>setScenario('loaded')} onUpdate={update} onRefresh={()=>{setScenario('loaded');setNotice('Example inquiries refreshed.')}} onExport={()=>{setExporting(true);window.setTimeout(()=>{setExporting(false);setNotice('Export preview only. No contacts downloaded.')},400)}} onChange={async(lead,remove)=>{setChanging(true);await new Promise(resolve=>window.setTimeout(resolve,400));setLeads(previous=>remove?previous.filter(item=>item.id!==lead.id):previous.map(item=>item.id===lead.id?{...item,needs_follow_up:!item.needs_follow_up}:item));if(remove)update({lead:null});setChanging(false);setNotice(remove?'Example inquiry deleted.':lead.needs_follow_up?'Marked as handled.':'Inquiry reopened.');return true}} onDismissNotice={()=>setNotice('')}/>
 </WorkspaceFrame>
}
