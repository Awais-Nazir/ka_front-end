'use client'

import { Message, Citation } from '@/lib/chat-context'
import { FileText } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface MessageProps {
  message: Message
}

export function ChatMessage({ message }: MessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-4 mb-6', isUser && 'flex-row-reverse')}>
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        {isUser ? 'Y' : 'A'}
      </div>

      {/* Content */}
      <div className={cn('min-w-0 max-w-2xl', !isUser && 'w-full')}>
        <div
          className={cn(
            'rounded-xl border px-4 py-3 break-words',
            isUser
              ? 'rounded-se-sm whitespace-pre-wrap border-primary bg-primary text-primary-foreground'
              : 'chat-markdown rounded-ss-sm bg-[var(--assistant-fill)] text-foreground'
          )}
        >
          {isUser ? message.content : (
            <Markdown remarkPlugins={[remarkGfm]} components={{
              a: ({ href, children }) => {
                const index = /^#source-(\d+)$/.exec(href || '')
                const citation = index ? message.citations?.[Number(index[1]) - 1] : null
                return citation ? <Popover><PopoverTrigger asChild><button className="text-[color:var(--source-ink)] underline hover:bg-[var(--source-fill)]" aria-label={`Read source ${index![1]}: ${citation.document_name}`}>{children}</button></PopoverTrigger><PopoverContent className="max-w-[85vw] text-sm"><strong>{citation.document_name}</strong>{citation.page_number && <span> · page {citation.page_number}</span>}<p className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap">{citation.content_preview}</p></PopoverContent></Popover> : <a href={href} rel="noreferrer">{children}</a>
              },
              table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
            }}>
              {message.content.replace(/\[Source (\d+)\]/g, (match, number) => message.citations?.[Number(number) - 1] ? `[Source ${number}](#source-${number})` : match)}
            </Markdown>
          )}
        </div>

        {/* Citations */}
        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.citations.map((citation: Citation, idx: number) => (
              <Popover key={idx}><PopoverTrigger asChild><button
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--source-ink)] bg-control px-2.5 py-1.5 text-sm font-semibold text-[color:var(--source-ink)] transition-colors hover:bg-[var(--source-fill)] active:bg-secondary"
                aria-label={`Read citation from ${citation.document_name}`}
              >
                <FileText size={13}/>
                <span className="truncate max-w-[220px]">Source {idx + 1} · {citation.document_name}</span>
                {citation.page_number && <span className="text-muted-foreground">p{citation.page_number}</span>}
              </button></PopoverTrigger><PopoverContent className="max-w-[85vw] text-sm"><strong className="break-words">{citation.document_name}</strong><p className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap break-words">{citation.content_preview}</p></PopoverContent></Popover>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
