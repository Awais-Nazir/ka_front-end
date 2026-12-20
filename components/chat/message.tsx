'use client'

import { Message, Citation } from '@/lib/chat-context'
import { FileText, LoaderCircle } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export function SourceCitation({citation,children}:{citation:Citation;children?:React.ReactNode}) {
  const title = citation.document_name + (citation.page_number ? ` · page ${citation.page_number}` : '')
  return <Popover><PopoverTrigger asChild><button type="button" className="chat-source" aria-label={`Read passage from ${title}`}><FileText size={14} aria-hidden="true"/>{children||title}</button></PopoverTrigger><PopoverContent className="max-w-[90vw] text-sm" aria-label="Supporting passage"><h3 className="font-medium break-words">{title}</h3><p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap break-words" dir="auto">{citation.content_preview}</p></PopoverContent></Popover>
}

export function ChatMessage({message,pending=false}:{message:Message;pending?:boolean}) {
  const isUser = message.role === 'user'
  const citations = message.citations||[]
  const used = [...new Set([...message.content.matchAll(/\[Source (\d+)\]/g)].map(match=>Number(match[1])-1))]
  const referenced = used.filter(index=>citations[index])
  const text = message.content.replace(/\[Source (\d+)\]/g,(match,number)=>citations[Number(number)-1]?`[citation](#source-${number})`:match)
  return <article className={cn('private-message',isUser&&'private-message-user')} aria-label={isUser?'Your question':'Folio answer'}>
    <span className="private-message-author">{isUser?'You':'Folio'}</span>
    <div className={cn(isUser?'private-question':'chat-markdown private-answer')}>
      {isUser?message.content:!message.content&&pending?<p role="status" className="private-answer-status"><LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/>Finding an answer in your sources…</p>:<Markdown remarkPlugins={[remarkGfm]} components={{
        a:({href,children})=>{const index=/^#source-(\d+)$/.exec(href||'');const citation=index?citations[Number(index[1])-1]:undefined;return citation?<SourceCitation citation={citation}/>:<a href={href} rel="noreferrer">{children}</a>},
        table:({children})=><div className="overflow-x-auto"><table>{children}</table></div>,
      }}>{text}</Markdown>}
      {!isUser&&pending&&message.content&&<p role="status" className="private-answer-status mt-3"><LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/>Writing answer…</p>}
    </div>
    {!isUser&&!pending&&citations.length>0&&referenced.length===0&&<details className="mt-3"><summary className="text-sm cursor-pointer py-2">Related passages</summary><div className="flex flex-wrap gap-2">{citations.map((citation,index)=><SourceCitation key={citation.chunk_id||index} citation={citation}/>)}</div></details>}
  </article>
}
