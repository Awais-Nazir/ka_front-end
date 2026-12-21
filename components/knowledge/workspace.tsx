'use client'

import { useEffect,useState } from 'react'
import Link from 'next/link'
import { FileText,MessageSquarePlus,Plus,Globe,Upload,ChevronDown } from 'lucide-react'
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
import {SystemScope,HeaderActions,FilterBar,Badge,Button as Action,DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem,DropdownMenuSeparator,RowActions} from '@/components/ui/system'

function sourceType(source:Document){
 if(source.source_kind==='website') return 'website'
 if(source.source_kind==='faq'||source.source_kind==='correction') return 'answer'
 return 'file'
}

export function KnowledgeWorkspace({onChanged,guided=false,businessIntro}:{onChanged?:()=>void;guided?:boolean;businessIntro?:{name:string;description:string}}){
  const {documents,isLoading,error,fetchDocuments,deleteDocument}=useDocuments()
  const [web,setWeb]=useState(false)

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
  const matching=documents.filter(d=>(kind==='all'||sourceType(d)===kind)&&(d.question||d.original_name).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  const add=(choose:()=>void,uploading:boolean)=><DropdownMenu>
    <DropdownMenuTrigger asChild><Action disabled={uploading}><Plus size={16}/>{uploading?'Uploading…':'Add source'}<ChevronDown size={14}/></Action></DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={choose}><Upload size={16}/>Upload file</DropdownMenuItem>
      <DropdownMenuItem onSelect={()=>setWeb(true)}><Globe size={16}/>Add web page</DropdownMenuItem>
      <DropdownMenuItem onSelect={()=>setEditing(null)}><MessageSquarePlus size={16}/>Add question &amp; answer</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  return <div className="space-y-5 knowledge-workspace">
    <WebsiteImport open={web} setOpen={setWeb} onSaved={()=>void saved()}/>
    <UploadArea compact showSample={!documents.length} onUploaded={()=>void saved()} trigger={guided||(!documents.length&&!isLoading)?undefined:(choose,uploading)=><HeaderActions>{add(choose,uploading)}</HeaderActions>}/>
    {(guided||(!documents.length&&!isLoading))&&<div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>setWeb(true)}>Add web page</Button><Button variant="outline" onClick={()=>setEditing(null)}>Add question &amp; answer</Button></div>}
    {showIntro&&<section className="library-business-intro"><h3>Use your business description</h3><p dir="auto">{businessIntro!.description}</p><Button type="button" variant="outline" disabled={introBusy} onClick={async()=>{setIntroBusy(true);setIntroError('');try{await api.post('/knowledge',{question:introQuestion,answer:businessIntro!.description,kind:'faq'},{timeout:15000});notifyUsageChanged();await saved()}catch(cause){setIntroError(handleApiError(cause).message)}finally{setIntroBusy(false)}}}>{introBusy?'Adding…':'Add description to library'}</Button>{introError&&<p role="alert" className="text-sm text-destructive">{introError}</p>}</section>}
    {!!documents.length&&<SystemScope className="inline-controls"><FilterBar compactOnMobile label="Library filters"
      search={{id:'knowledge-search',label:'Search library',placeholder:'Search sources',value:query,onChange:setQuery}}
      filters={[{id:'knowledge-kind',label:'Source type',value:kind,onChange:setKind,options:[{value:'all',label:'All sources'},{value:'file',label:'Files'},{value:'website',label:'Web pages'},{value:'answer',label:'Answers'}]}]}
      onClear={()=>{setQuery('');setKind('all')}}
      resultLabel={isLoading?'Updating library…':(matching.length!==documents.length?matching.length+' of ':'')+documents.length+(documents.length===1?' source':' sources')+(guided||visibilityError?'':' · '+publicIds.length+' selected for visitors')}/></SystemScope>}


    {error&&<div className="workspace-alert" role="alert"><p>{error}</p><Button variant="outline" onClick={()=>void fetchDocuments()}>Retry</Button></div>}
    {isLoading&&!documents.length?<p role="status">Loading your knowledge…</p>:!documents.length?<div className="rounded-xl border border-dashed border-border p-6"><MessageSquarePlus className="mb-3 text-muted-foreground"/><h3 className="font-medium">Add your business information</h3><p className="mt-2 text-sm text-muted-foreground">Upload a file, add a web page, or write a question and answer.</p></div>:!matching.length?<div className="workspace-state"><h3>No matching sources</h3><p>Try a different search or clear the filters above.</p></div>:<ul className="source-list folio-ui inline-controls">{matching.map(source=>{
      const title=source.question||source.original_name
      const type=sourceType(source)
      const Icon=type==='website'?Globe:type==='answer'?MessageSquarePlus:FileText
      const ready=source.status==='READY'
      const failed=source.status==='FAILED'
      return <li key={source.id}>
        <Icon size={20} aria-hidden="true"/>
        <div className="source-name"><h3 dir="auto">{ready?<DocumentPreview id={source.id} name={source.original_name} label={title}/>:title}</h3>
        <p>{source.source_kind==='correction'?'Reviewed correction':type==='answer'?'Question & answer':type==='website'?'Web page':'Document'}</p>
        {source.error_message&&<p role="alert" className="ui-error">{source.error_message}</p>}</div>
        <Badge tone={ready?'success':failed?'danger':'warning'}>{ready?'Ready':failed?'Needs attention':'Processing'}</Badge>
        <span className="source-access">{visibilityError?'Visibility unavailable':publicIds.includes(source.id)&&ready?'Selected for visitors':'Private'}</span>
        <div className="source-actions">
          {ready&&!guided&&<Action variant="secondary" size="small" asChild><Link href="/dashboard/chat" onClick={()=>{startDraft();setDocumentIds([source.id])}}>Ask a question</Link></Action>}
          <RowActions name={title} danger={{label:'Remove source',description:'“'+title+'” will stop informing future answers. This cannot be undone.',onConfirm:async()=>{await deleteDocument(source.id);onChanged?.()}}}>
            {source.source_kind!=='file'&&source.question&&<DropdownMenuItem disabled={!ready&&!failed} onSelect={()=>setEditing(source)}>Edit answer</DropdownMenuItem>}
            {ready&&!guided&&<><DropdownMenuItem asChild><Link href="/dashboard/chatbot">Manage visitor access</Link></DropdownMenuItem><DropdownMenuSeparator/></>}
          </RowActions>
        </div>
      </li>
    })}</ul>}

    <Dialog open={editing!==undefined} onOpenChange={open=>{if(!open)setEditing(undefined)}}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{editing?'Edit approved answer':'Add question & answer'}</DialogTitle><DialogDescription>This answer stays private until you share it with visitors.</DialogDescription></DialogHeader>{editing!==undefined&&<FaqEditor key={editing?.id||'new'} source={editing||undefined} onSaved={()=>void saved()} onCancel={()=>setEditing(undefined)}/>}</DialogContent></Dialog>
  </div>
}
