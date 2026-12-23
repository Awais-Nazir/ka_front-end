'use client'

import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { SourceCitation } from '@/components/chat/message'
import type { HostedReply } from '@/lib/hosted'

export default function AnswerMarkdown({reply, preview}: {reply: HostedReply; preview: boolean}) {
  return <Markdown remarkPlugins={[remarkGfm]} components={{a:({href,children})=>{const number=/^#source-(\d+)$/.exec(href||'');const source=number?reply.sources?.find(source=>source.number===Number(number[1])):undefined;return source?source.excerpt?<SourceCitation citation={{chunk_id:String(source.number),document_name:source.name,page_number:source.page??null,content_preview:source.excerpt}}/>:<span className="chat-source">{source.name}{source.page?` · page ${source.page}`:''}</span>:<a href={href} rel="noreferrer">{children}</a>}}}>{preview?reply.answer.replace(/\[Source (\d+)\]/g,(match,number)=>reply.sources?.some(source=>source.number===Number(number))?`[citation](#source-${number})`:match):reply.answer.replace(/[ \t]*\[Source [0-9]{1,2}\]/g,'')}</Markdown>
}
