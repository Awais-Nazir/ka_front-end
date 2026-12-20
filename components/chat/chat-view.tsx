'use client'

import { PaperWave } from '@/components/paper-wave'

import Link from 'next/link'
import { useDocuments } from '@/lib/documents-context'
import { useChat } from '@/lib/chat-context'
import { useEffect, useRef } from 'react'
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
  const chosen=ready.filter(doc=>!documentIds.length||documentIds.includes(doc.id))
  return <div className="flex min-h-0 flex-1 flex-col">
    {ready.length>0&&<div className="private-chat-sources"><details><summary><FileText size={15} aria-hidden="true"/>{chosen.length===1?chosen[0].original_name:`${chosen.length} sources`}<span>Change</span></summary><fieldset disabled={isMessageLoading}><legend className="sr-only">Sources for your question</legend>{ready.map(doc=><label key={doc.id}><input type="checkbox" checked={documentIds.includes(doc.id)} disabled={!documentIds.includes(doc.id)&&documentIds.length>=20} onChange={event=>setDocumentIds(event.target.checked?[...documentIds,doc.id]:documentIds.filter(id=>id!==doc.id))}/>{doc.original_name}</label>)}{documentIds.length>0&&<Button type="button" variant="ghost" onClick={()=>setDocumentIds([])}>Use all sources</Button>}</fieldset></details></div>}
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
