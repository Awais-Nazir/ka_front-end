'use client'

import { useEffect,useState } from 'react'
import Link from 'next/link'
import { FileText,MessageSquarePlus,Plus } from 'lucide-react'
import { DocumentPreview } from '@/components/documents/document-preview'
import { useChat } from '@/lib/chat-context'
import { notifyUsageChanged } from '@/lib/usage'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import { useDocuments,type Document } from '@/lib/documents-context'
import { UploadArea } from '@/components/documents/upload-area'
import { Button } from '@/components/ui/button'
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription } from '@/components/ui/dialog'
import { FaqEditor } from './faq-editor'
import { WebsiteImport } from './website-import'
import { ConfirmButton } from '@/components/ui/confirm-button'

export function KnowledgeWorkspace({onChanged,guided=false,businessIntro}:{onChanged?:()=>void;guided?:boolean;businessIntro?:{name:string;description:string}}){
  const {documents,isLoading,error,fetchDocuments,deleteDocument}=useDocuments()
  const [query,setQuery]=useState('')
  const [introBusy,setIntroBusy]=useState(false)
  const [introError,setIntroError]=useState('')
  const introQuestion=businessIntro?'About '+businessIntro.name:''
  const showIntro=!!businessIntro?.description&&!documents.some(source=>source.question===introQuestion)
  const [kind,setKind]=useState('all')
  const {startDraft,setDocumentIds}=useChat()
  const [visibilityError,setVisibilityError]=useState(false)
  const [editing,setEditing]=useState<Document|null>()
  const api=useApiClient()
  const [publicIds,setPublicIds]=useState<string[]>([])
  useEffect(()=>{
    let active=true
    api.get<{source_ids:string[]}>("/bot",{timeout:15000}).then(({data})=>{if(active){setPublicIds(data.source_ids);setVisibilityError(false)}}).catch(()=>{if(active){setPublicIds([]);setVisibilityError(true)}})
    return()=>{active=false}
  },[api,documents])
  useEffect(()=>{void fetchDocuments()},[fetchDocuments])
  const pending=documents.some(d=>d.status==='PENDING'||d.status==='PROCESSING')
  useEffect(()=>{
    if(!pending)return
    const timer=window.setInterval(()=>{if(!document.hidden)void fetchDocuments()},4000)
    return()=>window.clearInterval(timer)
  },[pending,fetchDocuments])
  async function saved(){setEditing(undefined);await fetchDocuments();onChanged?.()}
  const matching=documents.filter(d=>(kind==='all'||(kind==='files'?!['faq','correction'].includes(d.source_kind||''):['faq','correction'].includes(d.source_kind||'')))&&(d.question||d.original_name).toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <div className="space-y-5 knowledge-workspace">
    <div className="library-toolbar flex flex-wrap items-start justify-between gap-4">
      {!guided && <div><h2>Knowledge sources</h2>
        <p className="workspace-caption" role="status">{isLoading ? 'Updating library…' : error ? 'Library unavailable' :
          (query || kind !== 'all' ? matching.length + ' of ' : '') + documents.length + (documents.length === 1 ? ' source' : ' sources') +
          (visibilityError ? '' : ' · ' + publicIds.length + ' selected for visitors')}</p></div>}

      <div className="flex flex-wrap gap-2"><WebsiteImport onSaved={()=>void saved()}/><UploadArea compact showSample={!documents.length} onUploaded={()=>void saved()}/><Button variant="outline" onClick={()=>setEditing(null)}><Plus size={16}/>Add question &amp; answer</Button></div>
    </div>
    {showIntro&&<section className="library-business-intro"><h3>Use your business description</h3><p dir="auto">{businessIntro!.description}</p><Button type="button" variant="outline" disabled={introBusy} onClick={async()=>{setIntroBusy(true);setIntroError('');try{await api.post('/knowledge',{question:introQuestion,answer:businessIntro!.description,kind:'faq'},{timeout:15000});notifyUsageChanged();await saved()}catch(cause){setIntroError(handleApiError(cause).message)}finally{setIntroBusy(false)}}}>{introBusy?'Adding…':'Add description to library'}</Button>{introError&&<p role="alert" className="text-sm text-destructive">{introError}</p>}</section>}
    <div className="workspace-filters"><div><label htmlFor="knowledge-search">Search library</label><input id="knowledge-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a file, page or answer…"/></div><div><label htmlFor="knowledge-kind">Source type</label><select id="knowledge-kind" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All sources</option><option value="files">Documents & websites</option><option value="answers">FAQs & corrections</option></select></div></div>


    {error&&<div className="workspace-alert" role="alert"><p>{error}</p><Button variant="outline" onClick={()=>void fetchDocuments()}>Retry</Button></div>}
    {isLoading&&!documents.length?<p role="status">Loading your knowledge…</p>:!documents.length?<div className="rounded-xl border border-dashed border-border p-6"><MessageSquarePlus className="mb-3 text-muted-foreground"/><h3 className="font-medium">Add your business information</h3><p className="mt-2 text-sm text-muted-foreground">Upload a file, add a web page, or write a question and answer.</p><Button variant="outline" className="mt-4" onClick={()=>setEditing(null)}>Write a question & answer</Button></div>:!matching.length?<div className="workspace-state"><h3>No matching sources</h3><Button variant="outline" onClick={()=>{setQuery('');setKind('all')}}>Clear filters</Button></div>:<ul className="divide-y divide-border">{matching.map(source=><li key={source.id} className="flex flex-wrap gap-4 p-4">
      <FileText size={19} className="mt-1 shrink-0 text-muted-foreground"/>
      <div className="min-w-0 flex-1 basis-52"><h3 className="break-words text-sm font-medium" dir="auto">{source.question||source.original_name}</h3><p className="mt-1 text-xs text-muted-foreground">{source.source_kind==='correction'?'Reviewed correction':source.source_kind==='faq'?'Manual FAQ':source.source_kind==='website'?'Imported web page':source.ocr_requested?'PDF':'Uploaded document'} · {source.status==='READY'?'Ready':source.status==='FAILED'?'Needs attention':'Processing'}</p><p className="mt-1 text-xs font-medium">{visibilityError?'Visibility unavailable':publicIds.includes(source.id)&&source.status==='READY'?'Selected for visitors':'Private'}</p>{source.error_message&&<p className="mt-2 text-sm text-destructive">{source.error_message}</p>}</div>
      <div className="flex flex-wrap gap-2">
        {source.source_kind!=='file'&&source.question&&<Button variant="outline" size="sm" disabled={source.status==='PENDING'||source.status==='PROCESSING'} onClick={()=>setEditing(source)}>Edit answer</Button>}
        {source.status==='READY'&&<><DocumentPreview id={source.id} name={source.original_name}/>{!guided&&<><Button variant="outline" size="sm" asChild><Link href="/dashboard/chat" onClick={()=>{startDraft();setDocumentIds([source.id])}}>Ask a question</Link></Button><Button variant="ghost" size="sm" asChild><Link href="/dashboard/chatbot">Use in visitor chat</Link></Button></>}</>}
        <ConfirmButton label="Remove" quiet destructive description="It will stop informing future answers. This cannot be undone." onConfirm={async()=>{await deleteDocument(source.id);onChanged?.()}}/>
      </div>
    </li>)}</ul>}
    <Dialog open={editing!==undefined} onOpenChange={open=>{if(!open)setEditing(undefined)}}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{editing?'Edit approved answer':'Add question & answer'}</DialogTitle><DialogDescription>This answer stays private until you share it with visitors.</DialogDescription></DialogHeader>{editing!==undefined&&<FaqEditor key={editing?.id||'new'} source={editing||undefined} onSaved={()=>void saved()} onCancel={()=>setEditing(undefined)}/>}</DialogContent></Dialog>
  </div>
}
