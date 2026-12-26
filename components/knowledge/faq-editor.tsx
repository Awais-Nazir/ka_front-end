'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import type { Document } from '@/lib/documents-context'
import { notifyUsageChanged } from '@/lib/usage'

export function FaqEditor({
  source,
  copy = false,
  firstAnswer = false,
  initialQuestion = '',
  onSaved,
  onCancel,
}: {
  firstAnswer?: boolean
  copy?: boolean
  source?: Document
  initialQuestion?: string
  onSaved: (id: string) => void
  onCancel?: () => void
}) {
  const api = useApiClient()
  const [question, setQuestion] = useState(source?.question || initialQuestion)
  const [answer, setAnswer] = useState(source?.answer || '')
  const [kind, setKind] = useState(source?.source_kind === 'correction' ? 'correction' : 'faq')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function save(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = {
        question,
        answer,
        kind,
        ...(source && !copy ? { revision: source.updated_at } : {}),
      }
      const result =
        source && !copy
          ? await api.put('/knowledge/' + source.id, body, { timeout: 15000 })
          : await api.post('/knowledge', body, { timeout: 15000 })
      notifyUsageChanged()
      onSaved(result.data.id)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="faq-question">Customer question</Label>
        <Input
          id="faq-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          minLength={5}
          maxLength={500}
          required
          dir="auto"
          placeholder="When are you open?"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="faq-answer">Approved answer</Label>
        <Textarea
          id="faq-answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={5}
          minLength={2}
          maxLength={4000}
          required
          dir="auto"
          placeholder="We’re open Monday to Friday from 9 am to 5 pm."
        />
        <p className="text-xs text-muted-foreground">
          {answer.length.toLocaleString()} / 4,000 characters
        </p>
      </div>
      {!firstAnswer && (
        <>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={kind === 'correction'}
              onChange={(e) => setKind(e.target.checked ? 'correction' : 'faq')}
            />
            This corrects a previous answer
          </label>
          <p className="text-sm text-muted-foreground">
            {source && !copy
              ? 'Saving removes this source from public answers while it is reprocessed. Review and select it again before sharing.'
              : 'Saved in your library. It stays private until you share it with visitors.'}{' '}
          </p>
        </>
      )}
      {kind === 'correction' && (
        <p className="text-sm text-muted-foreground">
          Update or unselect any conflicting documents too. A correction does not silently rewrite your
          original files.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} type="submit">
          {busy ? 'Saving…' : source ? 'Save reviewed answer' : 'Add answer'}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
