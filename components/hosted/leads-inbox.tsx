'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Pagination } from '@/components/dashboard/workflow'
import { usePathname, useSearchParams } from 'next/navigation'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { InquiriesView, type Lead, type InquirySummary } from '@/components/leads/inquiries-view'

export function LeadsInbox({
  onChanged,
  summary,
  capture,
  summaryError,
  onSummaryRetry,
}: {
  onChanged?: () => void
  summary?: InquirySummary
  capture?: boolean
  summaryError?: boolean
  onSummaryRetry?: () => void
} = {}) {
  const api = useApiClient()
  const path = usePathname()
  const params = useSearchParams()
  const query = params.get('q') || ''
  const filter = ['pending', 'handled', 'due', 'contacted', 'waiting', 'closed'].includes(
    params.get('status') || '',
  )
    ? params.get('status')!
    : 'all'
  const channel = ['hosted', 'widget', 'whatsapp', 'unknown'].includes(params.get('channel') || '')
    ? params.get('channel')!
    : 'all'
  const selected = params.get('lead')
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [changing, setChanging] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const generation = useRef(0)
  const controller = useRef<AbortController | null>(null)
  const offset = Math.max(0, Number.parseInt(params.get('offset') || '0', 10) || 0)
  const [counts, setCounts] = useState({ total: 0, pending: 0, matched: 0, due: 0 })
  const [checked, setChecked] = useState<string[]>([])
  const load = useCallback(async () => {
    controller.current?.abort()
    const abort = new AbortController()
    controller.current = abort
    const version = ++generation.current
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get<typeof counts & { items: Lead[] }>('/bot/inbox', {
        params: { q: query, status: filter, channel, offset },
        timeout: 10000,
        signal: abort.signal,
      })
      if (version === generation.current && !abort.signal.aborted) {
        setLeads(data.items)
        setCounts({ total: data.total, pending: data.pending, matched: data.matched, due: data.due })
        setChecked([])
        if (!data.items.length && offset) {
          const next = new URL(location.href)
          next.searchParams.delete('offset')
          next.searchParams.delete('lead')
          window.history.replaceState(null, '', next)
        }
      }
    } catch (cause) {
      if (!abort.signal.aborted) {
        setLeads([])
        setError(handleApiError(cause).message)
      }
    } finally {
      if (!abort.signal.aborted) setLoading(false)
    }
  }, [api, query, filter, channel, offset])
  useEffect(() => {
    const t = setTimeout(() => void load(), query ? 230 : 0)
    return () => {
      clearTimeout(t)
      controller.current?.abort()
    }
  }, [load])
  function update(values: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString())
    if ('q' in values || 'channel' in values || 'status' in values) next.delete('offset')
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    window.history.replaceState(null, '', path + (next.size ? '?' + next.toString() : ''))
  }
  async function change(lead: Lead, remove = false, details?: Partial<Lead>) {
    if (changing) return false
    setChanging(true)
    setError('')
    try {
      if (remove) await api.delete('/bot/leads/' + lead.id, { timeout: 10000 })
      else
        await api.put(
          '/bot/leads/' + lead.id + '/follow-up',
          { needs_follow_up: !lead.needs_follow_up, ...details },
          { timeout: 10000 },
        )
      if (!details || filter !== 'all') update({ lead: null })
      await load()
      setNotice(
        details
          ? 'Follow-up saved.'
          : remove
            ? 'Inquiry deleted.'
            : lead.needs_follow_up
              ? 'Marked as handled.'
              : 'Inquiry reopened.',
      )
      onChanged?.()
      return true
    } catch (cause) {
      setError(handleApiError(cause).message)
      return false
    } finally {
      setChanging(false)
    }
  }
  async function exportCsv(mode = 'all') {
    setExporting(true)
    setError('')
    try {
      const { data } = await api.get<Blob>('/bot/inquiries.csv', {
        params: {
          scope: 'leads',
          ...(mode === 'filtered'
            ? { q: query, channel, status: filter }
            : mode === 'selected'
              ? { ids: checked }
              : {}),
        },
        paramsSerializer: { indexes: null },
        responseType: 'blob',
        timeout: 15000,
      })
      const url = URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url
      a.download = 'folio-leads.csv'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setNotice('Export downloaded. Store contact details securely.')
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setExporting(false)
    }
  }
  return (
    <InquiriesView
      page={{
        ...counts,
        checked,
        toggle: (id) =>
          setChecked((current) =>
            current.includes(id) ? current.filter((key) => key !== id) : [...current, id],
          ),
        exportCsv,
        pager: (
          <Pagination
            busy={loading}
            size={25}
            offset={offset}
            more={offset + 25 < counts.matched}
            go={(value) => update({ offset: String(value), lead: null })}
          />
        ),
      }}
      leads={leads}
      loading={loading}
      changing={changing}
      exporting={exporting}
      error={error}
      notice={notice}
      query={query}
      status={filter}
      channel={channel}
      selected={selected}
      summary={summary}
      capture={capture}
      summaryError={summaryError}
      onSummaryRetry={onSummaryRetry || (() => {})}
      onUpdate={update}
      onRefresh={() => {
        void load()
        onChanged?.()
      }}
      onExport={() => void exportCsv()}
      onChange={change}
      onDismissNotice={() => setNotice('')}
    />
  )
}
