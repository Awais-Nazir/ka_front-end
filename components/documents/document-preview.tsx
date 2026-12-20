 'use client'
import { useState } from 'react'
import { useApiClient } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'

export function DocumentPreview({id, name, label='Read extracted text'}: {id: string; name: string; label?:string}) {
  const api = useApiClient()
  const [passages, setPassages] = useState<{id: string; content: string; page_number?: number; chunk_index?: number}[]>([])
  const [next, setNext] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function load(offset = 0) {
    setLoading(true); setError('')
    if (!offset) setPassages([])
    try {
      const {data} = await api.get(`/documents/${id}/passages`, {params:{offset}})
      setPassages(previous => offset ? [...previous, ...data.passages] : data.passages)
      setNext(data.next_offset)
    } catch {setError('Could not load passages. Please try again.')} finally {setLoading(false)}
  }
  return <Dialog onOpenChange={open => {if(open) void load()}}>
    <DialogTrigger asChild><button className="wrap-anywhere text-left text-primary underline-offset-4 underline hover:decoration-2">{label}</button></DialogTrigger>
    <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader><DialogTitle className="wrap-anywhere pr-5">Text extracted from {name}</DialogTitle><DialogDescription>Preview the text Folio can search in this document.</DialogDescription></DialogHeader>
      {passages.map(passage => <p key={passage.id} className="whitespace-pre-wrap break-words border-b pb-4 text-sm"><span className="block font-medium text-muted-foreground mb-2">{passage.page_number ? `Page ${passage.page_number}` : `Passage ${(passage.chunk_index ?? 0) + 1}`}</span>{passage.content}</p>)}
      {loading && <p role="status">Loading passages…</p>}
      {error && <p role="alert">{error} <button className="underline" onClick={() => load(passages.length ? next ?? 0 : 0)}>Retry</button></p>}
      {!loading && !error && passages.length === 0 && <p>No extracted passages yet. Wait for the document to finish processing.</p>}
      {next !== null && <Button disabled={loading} onClick={() => load(next)}>Load more passages</Button>}
    </DialogContent>
  </Dialog>
}
