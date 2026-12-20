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
    <form onSubmit={handleSubmit} className="private-composer shrink-0 px-4 py-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex gap-3 items-end">
          <textarea
            value={message}
            onChange={(e) => setMessage(Array.from(e.target.value).slice(0, MAX_QUESTION_LENGTH).join(''))}
            onKeyDown={handleKeyDown}
            aria-label="Your question"
            placeholder="Type your question…"
            enterKeyHint="send"
            disabled={isSending || isLoading}
            rows={1}
            className="min-h-14 min-w-0 max-h-[200px] field-sizing-content flex-1 overflow-y-auto rounded-lg border border-slate-400 bg-white px-4 py-3 text-base text-black resize-none focus-visible:outline-2 focus-visible:outline-primary"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={!message.trim() || isSending || isLoading}
            className="size-12 shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

      </div>
    </form>
  )
}
