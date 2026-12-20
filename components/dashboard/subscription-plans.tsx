'use client'
import { useEffect,useState } from 'react'
import { Button } from '@/components/ui/button'
import { useApiClient,useAuth } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'

type Billing={mode:string;plan:string;active:boolean;starts_at:string|null;ends_at:string|null;questions:number|null;used:number|null;prepaid:number;prepaid_used:number;plans:Record<string,{price_pkr:number;questions:number;retention_days?:number;max_pdf_pages?:number;max_uploads_per_day?:number;ocr_max_pages?:number}>;period_days:number;trial_days:number;trial_questions:number;support_email:string}
export function SubscriptionPlans(){
 const api=useApiClient();const {user}=useAuth()
 const [version,setVersion]=useState(0)
 const [data,setData]=useState<Billing>();const [error,setError]=useState('')
 useEffect(()=>{const controller=new AbortController();void api.get<Billing>('/billing',{timeout:10000,signal:controller.signal}).then(({data})=>setData(data)).catch(cause=>{if(!controller.signal.aborted)setError(handleApiError(cause).message)});return()=>controller.abort()},[api,version])
 function request(plan:string){const body=['Hello Saswares,', '', 'Please send payment details for the Folio '+plan+' plan.', 'My account email: '+(user?.email||''), '', 'Please confirm the recipient name, amount and payment reference requirements.'].join('\n');return 'mailto:support@saswares.com?subject='+encodeURIComponent('Folio '+plan+' payment details')+'&body='+encodeURIComponent(body)}
 return <div className="space-y-5">
 {error&&<div className="workspace-alert" role="alert"><p>{error}</p><Button type="button" variant="outline" onClick={()=>{setError('');setVersion(v=>v+1)}}>Retry plans</Button></div>}
 {!data&&!error?<p role="status">Loading plans…</p>:data&&<>
 <section className="workspace-usage-section space-y-2"><h2 className="font-semibold">Your access</h2>
 <p className="text-sm">{data.mode==='legacy'?'Your existing account keeps its current daily allowance.':(data.active?'Active ':'Expired ')+data.plan+' access'+(data.ends_at?' · ends '+new Date(data.ends_at).toLocaleString():'.')}</p>
 <p className="text-sm text-muted-foreground">New accounts start with {data.trial_questions} questions total over {data.trial_days} days. Test chats, visitor chats and private chats share the allowance. There is no automatic charge or renewal.</p>
 {!!data.prepaid&&<p className="text-sm">{data.prepaid-data.prepaid_used} prepaid questions left. Prepaid capacity expires with the current paid period.</p>}
 </section>
 <div className="workspace-plan-options">{Object.entries(data.plans).map(([plan,offer])=><section key={plan} className="flex flex-col border-t border-border pt-6"><h2 className="font-semibold capitalize">{plan}</h2><p className="mt-3 text-2xl font-semibold">Rs. {offer.price_pkr.toLocaleString()}<span className="text-sm font-normal text-muted-foreground"> / {data.period_days} days</span></p><p className="mt-3 text-sm">{offer.questions.toLocaleString()} AI questions per paid period</p>
 <ul className="mt-2 text-sm text-muted-foreground">
 <li>{offer.retention_days??7} days of inquiry history</li>
 <li>{offer.max_pdf_pages??10} stored pages</li>
 <li>{offer.max_uploads_per_day??3} file or web imports per day</li>
 <li>{offer.ocr_max_pages===0?'Text recognition unavailable':(offer.ocr_max_pages??5)+' scanned pages per PDF'}</li>
 </ul><p className="mt-2 text-sm text-muted-foreground">Unused questions expire at period end. No automatic overage billing.</p><Button className="mt-5" asChild variant="outline"><a href={request(plan)}>Request payment details</a></Button></section>)}</div>
 <section className="workspace-usage-section space-y-3"><h2 className="font-semibold">Local payment, checked by a person</h2><ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground"><li>Email support@saswares.com with your Folio account email and chosen plan.</li><li>Wait for confirmed bank/Raast instructions. Check the recipient name before transferring.</li><li>Send the payment reference. Capacity is granted only after Saswares independently verifies payment.</li></ol><p className="text-sm text-muted-foreground">All plans accept files up to 10 MB. Each inquiry keeps the expiry date set when the visitor submitted it. Ask for a quote for extra prepaid questions; those expire with the active paid period. These limits may change for future purchases after pilot cost review.</p></section>
 </>}
 </div>
}
