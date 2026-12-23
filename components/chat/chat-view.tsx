'use client'

import { PaperWave } from '@/components/paper-wave'

import Link from 'next/link'
import { useDocuments } from '@/lib/documents-context'
import { useChat } from '@/lib/chat-context'
import { useEffect, useRef, useState } from 'react'
import { FileText } from 'lucide-react'
import { ChatMessage } from './message'
import { Button } from '@/components/ui/button'
import { MessageInput } from './message-input'

export function ChatView() {
  const {documents,fetchDocuments,error:documentError,isLoading:documentsLoading}=useDocuments()
  const {documentIds,setDocumentIds,messages,currentSessionId,draftVersion,isMessageLoading,sendMessage,fetchMessages}=useChat()
  const ready=documents.filter(doc=>doc.status==='READY')
  const processing=documents.some(doc=>['PENDING','PROCESSING'].includes(doc.status))
  const scrollArea=useRef<HTMLDivElement>(null)
  const followsMessages=useRef(true)
  useEffect(()=>{void fetchDocuments()},[fetchDocuments])
  useEffect(()=>{if(!processing||documentsLoading||documentError)return;const timer=setTimeout(()=>void fetchDocuments(),4000);return()=>clearTimeout(timer)},[processing,documentsLoading,documentError,fetchDocuments,documents])
  useEffect(()=>{if(currentSessionId){followsMessages.current=true;void fetchMessages(currentSessionId)}},[currentSessionId,fetchMessages])
  useEffect(()=>{const area=scrollArea.current;if(area&&followsMessages.current)area.scrollTop=area.scrollHeight},[messages])
  async function send(content:string){followsMessages.current=true;await sendMessage(currentSessionId,content,documentIds)}
  const [pick,setPick]=useState<string[]|null>(null)
  const [search,setSearch]=useState('')
  const chosen=ready.filter(doc=>!documentIds.length||documentIds.includes(doc.id))
  return <div className="flex min-h-0 flex-1 flex-col">
    {ready.length>0&&<div className="private-chat-sources"><details onToggle={e=>{if(e.currentTarget.open){setPick(documentIds.length?documentIds:null);setSearch('')}}}>
      <summary><FileText size={15}/>{!documentIds.length?'All ready sources ('+ready.length+')':chosen.length===1?chosen[0].original_name:chosen.length+' selected sources'}<span>Change</span></summary>
      <fieldset disabled={isMessageLoading}>
        <legend>Sources for private chat</legend>
        <label><input type="radio" name="scope" checked={pick===null} onChange={()=>setPick(null)}/>All ready sources</label>
        <label><input type="radio" name="scope" checked={!!pick} onChange={()=>setPick([])}/>Choose sources {pick&&pick.length+' of 20'}</label>
        {pick&&<><input className="folio-field" type="search" aria-label="Find sources" placeholder="Find sources" value={search} onChange={e=>setSearch(e.target.value)}/>
        {ready.filter(d=>d.original_name.toLowerCase().includes(search.toLowerCase())).map(doc=><label key={doc.id}><input type="checkbox" checked={pick.includes(doc.id)} disabled={!pick.includes(doc.id)&&pick.length>=20} onChange={event=>setPick(event.target.checked?[...pick,doc.id]:pick.filter(id=>id!==doc.id))}/>{doc.original_name}</label>)}</>}
        <div className="work-actions"><Button variant="ghost" onClick={e=>e.currentTarget.closest('details')?.removeAttribute('open')}>Cancel</Button>
        <Button disabled={pick?.length===0} onClick={e=>{setDocumentIds(pick||[]);e.currentTarget.closest('details')?.removeAttribute('open')}}>Apply selection</Button></div>
      </fieldset></details></div>}
    {documentError&&<div className="workspace-alert" role="alert"><p>{documentError}</p><Button variant="outline" disabled={documentsLoading} onClick={()=>void fetchDocuments()}>Try again</Button></div>}
    <div ref={scrollArea} onScroll={event=>{const area=event.currentTarget;followsMessages.current=area.scrollHeight-area.scrollTop-area.clientHeight<80}} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {!messages.length?<section className="private-chat-empty">
          <PaperWave/>
          {!ready.length?<><h2>{processing?'Your file is processing':'Add a source to start'}</h2>{documentsLoading?<p role="status">Loading sources…</p>:processing?<p role="status">You can ask a question when it is ready.</p>:<Button asChild><Link href="/dashboard/knowledge">Open library</Link></Button>}</>:<><h2>What would you like to know?</h2><div className="private-suggestions" aria-label="Suggested questions">{['Summarize this information.','What are the key dates and requirements?'].map(question=><Button type="button" key={question} variant="outline" disabled={isMessageLoading} onClick={()=>void send(question).catch(()=>{})}>{question}</Button>)}</div></>}
        </section>:messages.map((message,index)=><ChatMessage key={message.id} message={message} pending={isMessageLoading&&message.role==='assistant'&&index===messages.length-1}/>)}
        {isMessageLoading&&!messages.length&&<p role="status">Loading conversation…</p>}
      </div>
    </div>
    <MessageInput key={currentSessionId??draftVersion} onSend={send} isLoading={isMessageLoading||Boolean(documentError)||!ready.length}/>
  </div>
}
