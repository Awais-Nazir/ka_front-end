'use client'

import Link from 'next/link'
import { useDocuments } from '@/lib/documents-context'
import { useChat } from '@/lib/chat-context'
import { useEffect, useRef } from 'react'
import { ChatMessage } from './message'
import { MessageInput } from './message-input'

export function ChatView() {
  const { documents, fetchDocuments, isLoading: documentsLoading } = useDocuments()
  useEffect(() => {void fetchDocuments()}, [fetchDocuments])
  const ready = documents.filter(doc => doc.status === 'READY')
  const { documentIds, setDocumentIds, messages, currentSessionId, draftVersion, isMessageLoading, sendMessage, fetchMessages } = useChat()
  const scrollArea = useRef<HTMLDivElement>(null)
  const followsMessages = useRef(true)

  // Load messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      followsMessages.current = true
      fetchMessages(currentSessionId)
    }
  }, [currentSessionId, fetchMessages])

  // Scroll to bottom on new messages
  useEffect(() => {
    const area = scrollArea.current
    if (area && followsMessages.current) area.scrollTop = area.scrollHeight
  }, [messages])

  const handleSendMessage = async (content: string) => {
    followsMessages.current = true
    await sendMessage(currentSessionId, content, documentIds)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {ready.length > 0 && <div className="shrink-0 border-b bg-card px-4 py-2 text-sm sm:px-6">
        <details>
          <summary className="cursor-pointer rounded-md py-2 font-medium focus-visible:outline-2 focus-visible:outline-ring">
            Documents <span className="ms-1 font-normal text-muted-foreground">· {documentIds.length ? `${documentIds.length} selected` : 'All ready files'}</span>
          </summary>
          <fieldset disabled={isMessageLoading} className="space-y-1 py-2">
            <legend className="sr-only">Documents for this question</legend>
            <div className="max-h-40 overflow-y-auto overscroll-contain">
              {ready.map(doc => <label key={doc.id} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-muted">
                <input type="checkbox" className="size-4 shrink-0 accent-primary" checked={documentIds.includes(doc.id)}
                  disabled={!documentIds.includes(doc.id) && documentIds.length >= 20}
                  onChange={event => setDocumentIds(event.target.checked ? [...documentIds, doc.id] : documentIds.filter(id => id !== doc.id))} />
                <span className="min-w-0 wrap-anywhere">{doc.original_name}</span>
              </label>)}
            </div>
            {documentIds.length > 0 && <button type="button" className="px-2 py-2 text-primary underline" onClick={() => setDocumentIds([])}>Use all ready files</button>}
          </fieldset>
        </details>
      </div>}
      {/* Messages */}
      <div ref={scrollArea} onScroll={event => {
        const area = event.currentTarget
        followsMessages.current = area.scrollHeight - area.scrollTop - area.clientHeight < 80
      }} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-lg py-6 text-center text-muted-foreground sm:py-10">
              <h2 className="text-xl text-foreground mb-3">{ready.length ? 'What would you like to check?' : 'Start with a document'}</h2>
              <p>{ready.length ? 'Choose one file for a focused answer or several to compare versions.' : 'Upload a file or try the sample policies. Processing must finish before you can ask questions.'}</p>
              {!ready.length && <Link href="/dashboard/documents" className="my-4 inline-block text-primary underline">Open document library</Link>}
              {ready.length>0 && <div className="flex flex-wrap justify-center gap-2">{['What changed between these policy versions? Cite both versions.', 'List the key deadlines and limits with sources.', 'What information is missing or unclear?'].map(question=><button key={question} disabled={isMessageLoading} onClick={()=>void handleSendMessage(question).catch(()=>{})} className="rounded border px-3 py-2 text-sm text-foreground hover:bg-muted">{question}</button>)}</div>}
            </div>
          ) : (
            messages.map((message) => <ChatMessage key={message.id} message={message} />)
          )}

          {isMessageLoading && !messages.at(-1)?.content && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                A
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-3 w-32 bg-muted rounded animate-pulse"></div>
                <div className="h-3 w-24 bg-muted rounded animate-pulse"></div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Input */}
      <MessageInput key={currentSessionId ?? draftVersion} onSend={handleSendMessage} isLoading={isMessageLoading || documentsLoading || ready.length === 0} />
    </div>
  )
}
