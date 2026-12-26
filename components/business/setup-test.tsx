'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useApiClient, useAuth } from '@/lib/auth-context'
import { useDocuments } from '@/lib/documents-context'
import { handleApiError } from '@/lib/api'
import {
  hostedAnswer,
  HostedRequestError,
  type AskHosted,
  type ConnectHosted,
  type ChatProfile,
  type HostedSession,
} from '@/lib/hosted'
import { HostedConversation } from '@/components/hosted/conversation'
import { useUnsaved, SaveBar, Pagination } from '@/components/dashboard/workflow'
import { notifyUsageChanged } from '@/lib/usage'

export interface SetupBot extends ChatProfile {
  source_ids: string[]
  draft?: { id: string; base: string; sources: Record<string, string>; tested: boolean } | null
  history?: { id: string; replaced_at: string; sources: Record<string, string> }[]
  widget_enabled?: boolean
  whatsapp_enabled?: boolean
  widget_last_seen_at?: string
  revision: string
  hosted_slug: string | null
  enabled: boolean
  paused: boolean
  pause_reason?: import('@/lib/publishing').PublishingPause
  can_publish: boolean
}
type Changed = () => void | Promise<void>
export function SetupTest({
  onTested,
  onChanged,
  onDraftChange,
}: {
  onTested: Changed
  onChanged?: Changed
  onDraftChange?: (dirty: boolean) => void
}) {
  const api = useApiClient()
  const { getToken } = useAuth()
  const { documents, fetchDocuments, error: sourceError } = useDocuments()
  const [bot, setBot] = useState<SetupBot>()
  const [selected, setSelected] = useState<string[]>([])
  const [offset, setOffset] = useState(0)
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [focusId, setFocusId] = useState('')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    void fetchDocuments()
    setError('')
    void api
      .get<SetupBot>('/bot', { signal: controller.signal, timeout: 15000 })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setBot(data)
          const params = new URLSearchParams(window.location.search)
          const initial = data.draft ? Object.keys(data.draft.sources) : data.source_ids
          const add = params.get('add')?.split(',').filter(Boolean) || []
          setFocusId(params.get('source') || '')
          const replace = add.length === 1 ? params.get('replace') : null
          setSelected(Array.from(new Set([...initial.filter((id) => id !== replace), ...add])))
          onDraftChange?.(!!data.draft || !!replace || add.some((id) => !initial.includes(id)))
          setShowPreview(!!data.draft || data.source_ids.length > 0)
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(handleApiError(cause).message)
      })
    return () => controller.abort()
  }, [api, fetchDocuments, version])
  const base = bot?.draft ? Object.keys(bot.draft.sources) : bot?.source_ids || []
  const changed = !!bot && (selected.length !== base.length || selected.some((id) => !base.includes(id)))
  useUnsaved(changed)
  const draftId = bot?.draft?.id
  const live = !!(bot?.enabled || bot?.widget_enabled)
  const stale = !!bot?.draft && bot.draft.base !== bot.revision
  const additions = selected.filter((id) => !bot?.source_ids.includes(id))
  const removals = bot?.source_ids.filter((id) => !selected.includes(id)) || []
  function choose(next: string[]) {
    setSelected(next)
    const edited = next.length !== base.length || next.some((id) => !base.includes(id))
    setShowPreview(!edited && !!base.length)
    onDraftChange?.(edited || !!draftId)
  }
  function select(id: string, checked: boolean) {
    choose(checked ? [...selected, id] : selected.filter((key) => key !== id))
  }
  async function save(action: 'save' | 'discard' | 'apply' | 'pause') {
    if (!bot || busy) return
    setBusy(true)
    setError('')
    try {
      const version = {
        revision: bot.revision,
        draft_id: draftId,
        confirm_pause: action === 'pause' || undefined,
      }
      const { data } =
        action === 'save'
          ? await api.put<SetupBot>('/bot/draft', { ...version, source_ids: selected })
          : await api.post<SetupBot>('/bot/draft/' + action, version)
      const url = new URL(window.location.href)
      url.searchParams.delete('add')
      url.searchParams.delete('replace')
      window.history.replaceState(null, '', url)
      setBot(data)
      setSelected(data.draft ? Object.keys(data.draft.sources) : data.source_ids)
      setShowPreview(!!data.draft || !!data.source_ids.length)
      onDraftChange?.(!!data.draft)
      await onChanged?.()
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }
  const connect = useCallback<ConnectHosted>(
    async (signal) => {
      try {
        return (
          await api.post<HostedSession>(
            '/bot/preview',
            { draft_id: draftId },
            { signal, timeout: 15000 },
          )
        ).data
      } catch (cause) {
        throw new HostedRequestError(handleApiError(cause).message)
      }
    },
    [api, draftId],
  )
  const ask = useCallback<AskHosted>(
    async (session, message, signal, onProgress) => {
      try {
        const reply = await hostedAnswer(
          '/bot/preview/chat',
          { session, message, draft_id: draftId },
          signal,
          onProgress,
          getToken,
        )
        if (draftId && reply.answered)
          setBot((prev) =>
            prev?.draft?.id === draftId ? { ...prev, draft: { ...prev.draft, tested: true } } : prev,
          )
        if (!draftId) await onTested()
        return reply
      } finally {
        notifyUsageChanged()
      }
    },
    [getToken, onTested, draftId],
  )
  const ready = documents
    .filter((source) => source.status === 'READY')
    .sort((a, b) => Number(b.id === focusId) - Number(a.id === focusId))
  const matches = ready.filter((source) =>
    (source.question || source.original_name)
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  )
  const start = offset >= matches.length ? 0 : offset
  return (
    <div className="setup-test">
      <section className="setup-sources">
        <h2>Which information can Folio use?</h2>
        <p className="workspace-caption">
          {live
            ? 'Live sources stay unchanged until you publish.'
            : selected.length
              ? 'Only selected items can be used in answers.'
              : 'Tick an item below to try it privately.'}{' '}
          {selected.length > 0 && selected.length + ' selected.'}
        </p>
        {sourceError && (
          <div className="workspace-alert" role="alert">
            <p>{sourceError}</p>
            <Button type="button" variant="outline" onClick={() => void fetchDocuments()}>
              Retry library
            </Button>
          </div>
        )}
        {!bot && !error && <p role="status">Loading saved selection…</p>}
        {(ready.length > 6 || !!query) && (
          <label className="block text-sm">
            Find a source
            <input
              className="folio-field mt-2 w-full min-h-11 rounded-md border px-3"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setOffset(0)
              }}
            />
          </label>
        )}
        {ready.length ? (
          <>
            <fieldset disabled={busy || !bot || !!sourceError}>
              <legend className="sr-only">Sources visitors may use</legend>
              {matches.slice(start, start + 6).map((source) => (
                <label key={source.id} data-focused={source.id === focusId}>
                  <input
                    type="checkbox"
                    disabled={!selected.includes(source.id) && selected.length >= 100}
                    checked={selected.includes(source.id)}
                    onChange={(e) => select(source.id, e.target.checked)}
                  />
                  <span dir="auto">{source.question || source.original_name}</span>
                </label>
              ))}
            </fieldset>
            {!matches.length && <p role="status">No matching sources. Try another name.</p>}
            <Pagination
              offset={start}
              size={6}
              more={start + 6 < matches.length}
              go={setOffset}
              busy={busy}
            />
          </>
        ) : (
          <div className="workspace-state">
            <h3>No sources ready yet</h3>
            <Button asChild variant="outline">
              <Link href="/onboarding?step=information">Add information</Link>
            </Button>
          </div>
        )}
        {bot && (
          <>
            {(changed || stale || (bot.draft && !bot.draft.tested)) && (
              <div className="draft-summary">
                <strong>{changed ? 'Unsaved selection' : 'Private draft'}</strong>
                {live && (
                  <p>
                    {additions.length} added · {removals.length} removed
                  </p>
                )}
                {live &&
                  [...additions, ...removals].map((id) => (
                    <p key={id}>
                      {additions.includes(id) ? '+ ' : '− '}
                      {documents.find((d) => d.id === id)?.original_name || 'Unavailable source'}
                    </p>
                  ))}
                {selected.length > 100 && <p role="alert">Select at most 100 sources.</p>}
                {selected.some((id) => !ready.some((d) => d.id === id)) && (
                  <Button
                    variant="outline"
                    onClick={() => choose(selected.filter((id) => ready.some((d) => d.id === id)))}
                  >
                    Remove unavailable sources from draft
                  </Button>
                )}
                {!selected.length && (
                  <p role="alert">Select a ready source to keep answering visitors.</p>
                )}
                {!selected.length && !!bot.source_ids.length && (
                  <Button
                    variant="destructive"
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          'Pause replies on your link, website and WhatsApp? This clears the selection and draft. Library files are kept. Test and publish again to resume.',
                        )
                      )
                        void save('pause')
                    }}
                  >
                    Pause all channels and clear selection
                  </Button>
                )}
                {stale && <p role="alert">The previous version changed. Save and test a fresh draft.</p>}
                {changed || stale ? (
                  <SaveBar
                    busy={busy}
                    disabled={!selected.length || selected.length > 100 || !!sourceError}
                    save={() => save('save')}
                    discard={() => (stale ? void save('discard') : choose(base))}
                    label="Save & test privately"
                  />
                ) : (
                  <>
                    <p>
                      Ask a question below. Once Folio finds an answer, you can approve the selection.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={() => save('discard')}
                    >
                      Discard draft
                    </Button>
                  </>
                )}
              </div>
            )}
            {!!bot.history?.length && (
              <details>
                <summary>Previous source selections</summary>
                {bot.history.map((item) => (
                  <p key={item.id}>
                    {new Date(item.replaced_at).toLocaleString()} · {Object.keys(item.sources).length}{' '}
                    sources{' '}
                    <Button
                      variant="outline"
                      disabled={busy || changed}
                      onClick={() =>
                        choose(Object.keys(item.sources).filter((id) => ready.some((d) => d.id === id)))
                      }
                    >
                      Review available sources
                    </Button>
                  </p>
                ))}
                <p>Uses current file contents. Deleted files cannot be restored.</p>
              </details>
            )}
          </>
        )}
        {error && (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
            {
              <Button type="button" variant="outline" onClick={() => setVersion((v) => v + 1)}>
                Try again
              </Button>
            }
          </div>
        )}
      </section>
      {showPreview && !changed && bot && base.length && !stale ? (
        <section className="setup-live-test" aria-label="Test your assistant">
          <HostedConversation key={draftId || bot.revision} connect={connect} ask={ask} preview />
        </section>
      ) : null}
      {bot?.draft?.tested && !changed && !stale && (
        <div className="draft-summary">
          <p role="status">
            Folio answered your question.{' '}
            {live
              ? 'Publishing replaces the information used in live chats.'
              : 'Approve this selection to continue to sharing.'}
          </p>
          {live &&
            [...additions, ...removals].map((id) => {
              const source = documents.find((d) => d.id === id)
              return (
                <p key={id}>
                  {additions.includes(id) ? 'Add' : 'Remove'} ·{' '}
                  {source?.question || source?.original_name || 'Unavailable source'}
                </p>
              )
            })}
          <SaveBar
            busy={busy}
            save={() => save('apply')}
            discard={() => save('discard')}
            label={live ? 'Publish changes' : 'Approve selection'}
          />
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </div>
  )
}
