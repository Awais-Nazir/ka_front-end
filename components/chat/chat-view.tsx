'use client'

import Link from 'next/link'
import { useDocuments } from '@/lib/documents-context'
import { useChat } from '@/lib/chat-context'
import { useEffect, useRef } from 'react'
import { ChatMessage } from './message'
import { Button } from '@/components/ui/button'
import { MessageInput } from './message-input'

export function ChatView() {
  const { documents, fetchDocuments, error: documentError, isLoading: documentsLoading } = useDocuments()
  useEffect(() => {void fetchDocuments()}, [fetchDocuments])
  const ready = documents.filter(doc => doc.status === 'READY')
  const processing = documents.some(doc => doc.status === 'PENDING' || doc.status === 'PROCESSING')
  useEffect(() => {
    if (!processing || documentsLoading || documentError) return
    const timer = window.setTimeout(() => { void fetchDocuments() }, 4000)
    return () => window.clearTimeout(timer)
  }, [documents, processing, documentsLoading, documentError, fetchDocuments])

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
      {documentError && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-card px-4 py-2 sm:px-6">
          <p role="status" className="text-sm">{documentError}</p>
          <Button variant="outline" disabled={documentsLoading} onClick={() => void fetchDocuments()}>Retry document list</Button>
        </div>
      )}
      {/* Messages */}
      <div ref={scrollArea} onScroll={event => {
        const area = event.currentTarget
        followsMessages.current = area.scrollHeight - area.scrollTop - area.clientHeight < 80
      }} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <section className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-5 sm:p-8">
              <h2 className="library-title">{ready.length ? 'Ask your PDFs' : 'Start with a PDF'}</h2>
              <p className="mt-3 text-muted-foreground" role="status">
                {documentError ? 'Your documents must be available before you can send a question.' : ready.length ? 'Ask a question and open a source to read the passage behind the answer.'
                  : processing ? 'Your PDF is processing. You can ask a question here as soon as it is ready.'
                  : documentsLoading ? 'Checking your document library…'
                  : 'Upload a PDF with selectable text to start your private chat.'}
              </p>
              {!ready.length && !documentError && !documentsLoading && <Button asChild className="mt-4"><Link href="/dashboard/documents">Open document library</Link></Button>}
              {ready.length > 0 && !documentError && <div className="mt-5 flex flex-wrap gap-2">
                {['List the key deadlines and limits with sources.', ...(ready.filter(doc => !documentIds.length || documentIds.includes(doc.id)).length > 1 ? ['What changed between these policy versions? Cite both versions.'] : [])].map(question =>
                  <Button key={question} variant="outline" disabled={isMessageLoading} onClick={() => void handleSendMessage(question).catch(() => {})}
                    className="h-auto min-h-11 whitespace-normal text-start">{question}</Button>)}
              </div>}
            </section>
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
      <MessageInput key={currentSessionId ?? draftVersion} onSend={handleSendMessage} isLoading={isMessageLoading || Boolean(documentError) || ready.length === 0} />
    </div>
  )
}
