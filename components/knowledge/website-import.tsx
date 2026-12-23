'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { notifyUsageChanged } from '@/lib/usage'

interface Preview {
  title: string
  text: string
  url: string
  preview_token: string
}
export function WebsiteImport({
  initialUrl = '',
  open,
  setOpen,
  onSaved,
}: {
  initialUrl?: string
  open: boolean
  setOpen: (open: boolean) => void
  onSaved: (id: string) => void
}) {
  const api = useApiClient()

  const [url, setUrl] = useState(initialUrl)
  const [preview, setPreview] = useState<Preview>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function fetchPage(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setPreview(undefined)
    try {
      setPreview(
        (await api.post<Preview>('/knowledge/website/preview', { url }, { timeout: 20000 })).data,
      )
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }
  async function save() {
    if (!preview) return
    setBusy(true)
    setError('')
    try {
      const result = await api.post(
        '/knowledge/website',
        { text: preview.text, preview_token: preview.preview_token, approved: true },
        { timeout: 15000 },
      )
      notifyUsageChanged()
      setOpen(false)
      setPreview(undefined)
      onSaved(result.data.id)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add a web page</DialogTitle>
            <DialogDescription>Add a public page you own or have permission to use.</DialogDescription>
          </DialogHeader>
          <form onSubmit={fetchPage} className="space-y-3">
            <Label htmlFor="import-url">Page URL</Label>
            <Input
              id="import-url"
              type="url"
              value={url}
              maxLength={2048}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.edu.pk/admissions"
              required
            />
            <Button type="submit" variant="outline" disabled={busy}>
              {busy ? 'Working…' : 'Check page'}
            </Button>
          </form>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {preview && (
            <div className="space-y-4 border-t border-border pt-4">
              <h3 className="font-medium">{preview.title}</h3>
              <p className="break-all text-xs text-muted-foreground">{preview.url}</p>
              <details>
                <summary className="min-h-11 cursor-pointer py-3 text-sm">Review page text</summary>
                <div className="max-h-64 overflow-auto space-y-3 text-sm" dir="auto">
                  {preview.text
                    .split(/\n\s*\n/)
                    .filter(Boolean)
                    .map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                </div>
              </details>
              <Button disabled={busy} onClick={() => void save()}>
                {busy ? 'Adding…' : 'Add page to library'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
