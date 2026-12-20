"use client"
import { Suspense,useCallback,useEffect,useState } from 'react'
import { LeadsInbox } from '@/components/hosted/leads-inbox'
import { useApiClient } from '@/lib/auth-context'
import { SystemScope,PageHeader,Skeleton } from '@/components/ui/system'

type Summary={leads:number;leads_to_follow_up:number}
export function LeadsDashboard(){
 const api=useApiClient();const [version,setVersion]=useState(0);const [summary,setSummary]=useState<Summary>();const [capture,setCapture]=useState<boolean>();const [error,setError]=useState(false);const refresh=useCallback(()=>setVersion(v=>v+1),[])
 useEffect(()=>{const controller=new AbortController();setError(false);void Promise.all([api.get<Summary>('/business/insights',{signal:controller.signal,timeout:10000}),api.get<{capture_leads:boolean}>('/business/follow-up',{signal:controller.signal,timeout:10000})]).then(([totals,settings])=>{setSummary(totals.data);setCapture(settings.data.capture_leads)}).catch(()=>{if(!controller.signal.aborted)setError(true)});return()=>controller.abort()},[api,version])
 return <Suspense fallback={<SystemScope className="inquiries-page"><PageHeader title="Inquiries"/><div className="inquiries-loading" role="status" aria-label="Loading inquiries"><Skeleton/><Skeleton/><Skeleton/></div></SystemScope>}><LeadsInbox onChanged={refresh} summary={summary} capture={capture} summaryError={error} onSummaryRetry={refresh}/></Suspense>
}
