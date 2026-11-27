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
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      fetchMessages(currentSessionId)
    }
  }, [currentSessionId, fetchMessages])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (content: string) => {
    await sendMessage(currentSessionId, content, documentIds)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b px-4 py-3 text-sm">
        <label htmlFor="document-scope" className="font-medium">Documents for this question</label>
        <select id="document-scope" multiple value={documentIds} disabled={isMessageLoading} onChange={event => setDocumentIds(Array.from(event.target.selectedOptions, option=>option.value).slice(0,20))} className="mt-2 block max-h-28 w-full rounded border bg-background p-2">
          {ready.map(doc=><option key={doc.id} value={doc.id}>{doc.original_name}</option>)}
        </select>
        <p className="mt-1 text-xs text-muted-foreground">{documentIds.length ? `${documentIds.length} selected. Hold Ctrl or Command to compare files.` : 'All ready documents. Select files to focus the answer.'} {documentIds.length>0 && <button className="underline" onClick={()=>setDocumentIds([])}>Clear selection</button>}</p>
      </div>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 bg-background">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <h2 className="text-xl text-foreground mb-3">{ready.length ? 'What would you like to check?' : 'Start with a document'}</h2>
              <p>{ready.length ? 'Choose one file for a focused answer or several to compare versions.' : 'Upload a file or try the sample policies. Processing must finish before you can ask questions.'}</p>
              <Link href="/dashboard/documents" className="inline-block my-4 text-primary underline">Open document library</Link>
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

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <MessageInput key={currentSessionId ?? draftVersion} onSend={handleSendMessage} isLoading={isMessageLoading || documentsLoading || ready.length === 0} />
    </div>
  )
}
