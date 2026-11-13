'use client'

import Link from 'next/link'
import { useChat } from '@/lib/chat-context'
import { useEffect, useRef } from 'react'
import { ChatMessage } from './message'
import { MessageInput } from './message-input'

export function ChatView() {
  const { messages, currentSessionId, draftVersion, isMessageLoading, sendMessage, fetchMessages } = useChat()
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
    await sendMessage(currentSessionId, content)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 bg-background">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <h2 className="text-xl text-foreground mb-3">Start with a document</h2>
              <p>Upload a report, wait for Ready, then ask a question here.</p>
              <Link href="/dashboard/documents" className="inline-block my-4 text-primary underline">Open document library</Link>
              <p className="text-sm">Try: What are the main findings? Which dates or decisions changed?</p>
            </div>
          ) : (
            messages.map((message) => <ChatMessage key={message.id} message={message} />)
          )}

          {isMessageLoading && !messages.some(message => message.role === 'assistant' && message.content) && (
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
      <MessageInput key={currentSessionId ?? draftVersion} onSend={handleSendMessage} isLoading={isMessageLoading} />
    </div>
  )
}
