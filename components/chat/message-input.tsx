'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Send } from 'lucide-react'
import { MAX_QUESTION_LENGTH } from '@/lib/usage'

interface MessageInputProps {
  onSend: (message: string) => Promise<void>
  isLoading: boolean
}

export function MessageInput({ onSend, isLoading }: MessageInputProps) {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isSending || isLoading) return

    setIsSending(true)
    try {
      await onSend(message)
      setMessage('')
    } catch {
      // The provider displays the error. Keep the draft available for retry.
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      e.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="shrink-0 border-t bg-card px-4 py-3 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex gap-3 items-end">
          <textarea
            value={message}
            onChange={(e) => setMessage(Array.from(e.target.value).slice(0, MAX_QUESTION_LENGTH).join(''))}
            onKeyDown={handleKeyDown}
            aria-label="Message"
            placeholder="Ask about your documents…"
            enterKeyHint="send"
            disabled={isSending || isLoading}
            rows={1}
            className="min-w-0 max-h-[200px] field-sizing-content flex-1 overflow-y-auto rounded-lg border bg-background px-4 py-3 text-base resize-none focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={!message.trim() || isSending || isLoading}
            className="size-11 shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="hidden sm:block text-xs text-muted-foreground mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </form>
  )
}
