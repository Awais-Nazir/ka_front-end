'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { FileText, MessageSquarePlus, Plus, Globe, Upload, ChevronDown } from 'lucide-react'
import { DocumentPreview } from '@/components/documents/document-preview'
import { useChat } from '@/lib/chat-context'
import { notifyUsageChanged } from '@/lib/usage'
import { handleApiError } from '@/lib/api'
import { useApiClient } from '@/lib/auth-context'
import { useDocuments, type Document } from '@/lib/documents-context'
import { UploadArea } from '@/components/documents/upload-area'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { FaqEditor } from './faq-editor'
import { Pagination } from '@/components/dashboard/workflow'
import { WebsiteImport } from './website-import'
import {
  SystemScope,
  HeaderActions,
  FilterBar,
  Badge,
  Button as Action,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  RowActions,
} from '@/components/ui/system'

function sourceType(source: Document) {
  if (source.source_kind === 'website') return 'website'
  if (source.source_kind === 'faq' || source.source_kind === 'correction') return 'answer'
  return 'file'
}

export function KnowledgeWorkspace({
  onChanged,
  guided = false,
  businessIntro,
}: {
  onChanged?: () => void
  guided?: boolean
  businessIntro?: { name: string; description: string }
}) {
  const { documents, isLoading, error, fetchDocuments, deleteDocument } = useDocuments()
  const [offset, setOffset] = useState(0)
  const [order, setOrder] = useState('recent')
  const [visibility, setVisibility] = useState('all')
  const [status, setStatus] = useState('all')
  const [url, setUrl] = useState('')
  const [fileTarget, setFileTarget] = useState<Document>()
  const [replacement, setReplacement] = useState<{ previous: Document; id: string }>()
  const newCopy = documents.find((d) => d.id === replacement?.id)
  function finishCopy(id: string, previous?: Document) {
    if (previous && previous.id !== id && publicIds.includes(previous.id))
      setReplacement({ previous, id })
    setFileTarget(undefined)
    void saved()
  }
  const [category, setCategory] = useState('all')
  const [label, setLabel] = useState('')
  const [categorizing, setCategorizing] = useState(false)
  const [categoryError, setCategoryError] = useState('')
  const categories = [...new Set(documents.flatMap((d) => (d.category ? [d.category] : [])))].sort()
  async function categorize() {
    setCategorizing(true)
    setCategoryError('')
    try {
      await api.put('/documents/category', { ids: checked, category: label.trim() })
      setCategory('all')
      setLabel('')
      setChecked([])
      await saved()
    } catch (cause) {
      setCategoryError(handleApiError(cause).message)
    } finally {
      setCategorizing(false)
    }
  }
  const [checked, setChecked] = useState<string[]>([])
  const [webTarget, setWebTarget] = useState<string>()
  const [web, setWeb] = useState(false)

  const [query, setQuery] = useState('')
  const [introBusy, setIntroBusy] = useState(false)
  const [introError, setIntroError] = useState('')
  const introQuestion = businessIntro ? 'About ' + businessIntro.name : ''
  const showIntro =
    !!businessIntro?.description && !documents.some((source) => source.question === introQuestion)
  const [kind, setKind] = useState('all')
  const { startDraft, setDocumentIds } = useChat()
  const [visibilityLoading, setVisibilityLoading] = useState(true)
  const [visibilityError, setVisibilityError] = useState(false)
  const [editing, setEditing] = useState<Document | null>()
  const api = useApiClient()
  const [publicIds, setPublicIds] = useState<string[]>([])
  useEffect(() => {
    let active = true
    setVisibilityLoading(true)
    api
      .get<{ source_ids: string[] }>('/bot', { timeout: 15000 })
      .then(({ data }) => {
        if (active) {
          setPublicIds(data.source_ids)
          setVisibilityError(false)
        }
      })
      .catch(() => {
        if (active) {
          setPublicIds([])
          setVisibilityError(true)
        }
      })
      .finally(() => {
        if (active) setVisibilityLoading(false)
      })
    return () => {
      active = false
    }
  }, [api, documents])
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('status') === 'FAILED') setStatus('FAILED')
    void fetchDocuments()
  }, [fetchDocuments])
  const pending = documents.some((d) => d.status === 'PENDING' || d.status === 'PROCESSING')
  useEffect(() => {
    if (!pending) return
    const timer = window.setInterval(() => {
      if (!document.hidden) void fetchDocuments()
    }, 4000)
    return () => window.clearInterval(timer)
  }, [pending, fetchDocuments])
  async function saved() {
    setEditing(undefined)
    await fetchDocuments()
    onChanged?.()
  }
  const size = guided ? 3 : 15
  useEffect(() => setOffset(0), [kind, status, order, visibility, query, category])
  const matching = documents
    .filter(
      (d) =>
        (category === 'all' || category === 'category:' + (d.category || '')) &&
        (status === 'all' ||
          (status === 'processing' ? !['READY', 'FAILED'].includes(d.status) : status === d.status)) &&
        (visibility === 'all' ||
          (!visibilityError && (visibility === 'public') === publicIds.includes(d.id))) &&
        (kind === 'all' || sourceType(d) === kind) &&
        (d.question || d.original_name).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    )
    .sort((a, b) =>
      order === 'name'
        ? a.original_name.localeCompare(b.original_name)
        : Date.parse(order === 'added' ? b.created_at : b.updated_at) -
          Date.parse(order === 'added' ? a.created_at : a.updated_at),
    )
  const start = offset >= matching.length ? 0 : offset
  const add = (choose: () => void, uploading: boolean) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Action disabled={uploading}>
          <Plus size={16} />
          {uploading ? 'Uploading…' : 'Add source'}
          <ChevronDown size={14} />
        </Action>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={choose}>
          <Upload size={16} />
          Upload file
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            setWebTarget(undefined)
            setUrl('')
            setWeb(true)
          }}
        >
          <Globe size={16} />
          Add web page
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setEditing(null)}>
          <MessageSquarePlus size={16} />
          Add question &amp; answer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  return (
    <div className="space-y-5 knowledge-workspace">
      <Dialog
        open={!!fileTarget}
        onOpenChange={(open) => {
          if (!open) setFileTarget(undefined)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload replacement file</DialogTitle>
            <DialogDescription>
              {fileTarget?.original_name} stays selected until you test and publish the new copy.
            </DialogDescription>
          </DialogHeader>
          <UploadArea compact showSample={false} onUploaded={(id) => finishCopy(id, fileTarget)} />
        </DialogContent>
      </Dialog>
      {replacement && (
        <section className="library-business-intro" aria-live="polite">
          <h3>Replace {replacement.previous.question || replacement.previous.original_name}</h3>
          <p>
            {newCopy?.status === 'READY'
              ? 'Review the new selection in a private draft before publishing.'
              : newCopy?.status === 'FAILED'
                ? 'The new copy failed to process. Your original is still selected.'
                : 'Processing your private copy. The original stays selected.'}
          </p>
          <div className="work-actions">
            {newCopy?.status === 'READY' && (
              <Button asChild>
                <Link
                  href={'/dashboard/chatbot?add=' + newCopy.id + '&replace=' + replacement.previous.id}
                >
                  Review replacement
                </Link>
              </Button>
            )}
            <Button variant="outline" onClick={() => setReplacement(undefined)}>
              Keep both in Library
            </Button>
          </div>
        </section>
      )}
      <WebsiteImport
        key={url}
        initialUrl={url}
        open={web}
        setOpen={setWeb}
        onSaved={(id) =>
          finishCopy(
            id,
            documents.find((d) => d.id === webTarget),
          )
        }
      />
      <UploadArea
        compact
        showSample={!guided && !documents.length}
        onUploaded={() => void saved()}
        trigger={
          guided
            ? (choose, uploading) => (
                <div className="setup-methods">
                  <Button onClick={() => setEditing(null)}>Add question &amp; answer</Button>
                  <Button variant="outline" onClick={() => setWeb(true)}>
                    Add web page
                  </Button>
                  <Button variant="outline" onClick={choose} disabled={uploading}>
                    {uploading ? 'Uploading…' : 'Upload file'}
                  </Button>
                  <p>Upload a PDF, Word document or text file.</p>
                </div>
              )
            : !documents.length && !isLoading
              ? undefined
              : (choose, uploading) => <HeaderActions>{add(choose, uploading)}</HeaderActions>
        }
      />
      {!guided && !documents.length && !isLoading && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setWeb(true)}>
            Add web page
          </Button>
          <Button variant="outline" onClick={() => setEditing(null)}>
            Add question &amp; answer
          </Button>
        </div>
      )}
      {showIntro && (
        <section className="library-business-intro">
          <h3>Use your business description</h3>
          <p dir="auto">{businessIntro!.description}</p>
          <Button
            type="button"
            variant="outline"
            disabled={introBusy}
            onClick={async () => {
              setIntroBusy(true)
              setIntroError('')
              try {
                await api.post(
                  '/knowledge',
                  { question: introQuestion, answer: businessIntro!.description, kind: 'faq' },
                  { timeout: 15000 },
                )
                notifyUsageChanged()
                await saved()
              } catch (cause) {
                setIntroError(handleApiError(cause).message)
              } finally {
                setIntroBusy(false)
              }
            }}
          >
            {introBusy ? 'Adding…' : 'Add description to library'}
          </Button>
          {introError && (
            <p role="alert" className="text-sm text-destructive">
              {introError}
            </p>
          )}
        </section>
      )}
      {!!documents.length && (!guided || documents.length > size) && (
        <SystemScope className="inline-controls">
          <FilterBar
            compactOnMobile
            label="Library filters"
            search={{
              id: 'knowledge-search',
              label: 'Search library',
              placeholder: 'Search sources',
              value: query,
              onChange: setQuery,
            }}
            filters={[
              {
                id: 'knowledge-kind',
                label: 'Source type',
                value: kind,
                onChange: setKind,
                options: [
                  { value: 'all', label: 'All sources' },
                  { value: 'file', label: 'Files' },
                  { value: 'website', label: 'Web pages' },
                  { value: 'answer', label: 'Answers' },
                ],
              },
              ...(guided
                ? []
                : [
                    {
                      id: 'source-status',
                      label: 'Processing status',
                      value: status,
                      onChange: setStatus,
                      options: [
                        { value: 'all', label: 'All statuses' },
                        { value: 'READY', label: 'Ready' },
                        { value: 'processing', label: 'Processing' },
                        { value: 'FAILED', label: 'Needs attention' },
                      ],
                    },
                    {
                      id: 'visibility',
                      label: 'Visitor access',
                      value: visibility,
                      onChange: setVisibility,
                      options: [
                        { value: 'all', label: 'All visibility' },
                        { value: 'public', label: 'Selected for visitors' },
                        { value: 'private', label: 'Private' },
                      ],
                    },
                    ...(categories.length
                      ? [
                          {
                            id: 'category',
                            label: 'Category',
                            value: category,
                            onChange: setCategory,
                            options: [
                              { value: 'all', label: 'All categories' },
                              { value: 'category:', label: 'Uncategorized' },
                              ...categories.map((label) => ({ value: 'category:' + label, label })),
                            ],
                          },
                        ]
                      : []),
                    {
                      id: 'ordering',
                      label: 'Sort by',
                      value: order,
                      defaultValue: 'recent',
                      onChange: setOrder,
                      options: [
                        { value: 'recent', label: 'Recently updated' },
                        { value: 'added', label: 'Recently added' },
                        { value: 'name', label: 'Name A–Z' },
                      ],
                    },
                  ]),
            ]}
            onClear={() => {
              setCategory('all')
              setQuery('')
              setKind('all')
              setStatus('all')
              setOrder('recent')
              setVisibility('all')
            }}
            resultLabel={
              isLoading
                ? 'Updating library…'
                : (matching.length !== documents.length ? matching.length + ' of ' : '') +
                  documents.length +
                  (documents.length === 1 ? ' source' : ' sources') +
                  (guided || visibilityError ? '' : ' · ' + publicIds.length + ' selected for visitors')
            }
          />
        </SystemScope>
      )}

      {!!checked.length && (
        <div className="work-actions">
          <input
            className="rounded-lg border bg-background px-3 py-2"
            aria-label="Category for selected sources"
            placeholder="Category name"
            maxLength={60}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Action variant="secondary" disabled={categorizing} onClick={categorize}>
            {label.trim() ? 'Assign category' : 'Clear category'}
          </Action>
          {categoryError && <span role="alert">{categoryError}</span>}
          <Action variant="secondary" disabled={categorizing} onClick={() => setChecked([])}>
            Clear selection
          </Action>
          <Action asChild>
            <Link href={'/dashboard/chatbot?add=' + checked.join(',')}>
              Review {checked.length} sources in draft
            </Link>
          </Action>
        </div>
      )}
      {error && (
        <div className="workspace-alert" role="alert">
          <p>{error}</p>
          <Button variant="outline" onClick={() => void fetchDocuments()}>
            Retry
          </Button>
        </div>
      )}
      {isLoading && !documents.length ? (
        <p role="status">Loading your knowledge…</p>
      ) : !documents.length ? (
        guided ? null : (
          <div className="rounded-xl border border-dashed border-border p-6">
            <MessageSquarePlus className="mb-3 text-muted-foreground" />
            <h3 className="font-medium">Add your business information</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Upload a file, add a web page, or write a question and answer.
            </p>
          </div>
        )
      ) : !matching.length ? (
        <div className="workspace-state">
          <h3>No matching sources</h3>
          <p>Try a different search or clear the filters above.</p>
        </div>
      ) : (
        <ul className="source-list folio-ui inline-controls">
          {matching.slice(start, start + size).map((source) => {
            const title = source.question || source.original_name
            const type = sourceType(source)
            const Icon = type === 'website' ? Globe : type === 'answer' ? MessageSquarePlus : FileText
            const ready = source.status === 'READY'
            const failed = source.status === 'FAILED'
            return (
              <li key={source.id}>
                {ready && !guided ? (
                  <label className="source-check">
                    <input
                      aria-label={'Select ' + title}
                      type="checkbox"
                      disabled={categorizing || (checked.length >= 100 && !checked.includes(source.id))}
                      checked={checked.includes(source.id)}
                      onChange={(e) =>
                        setChecked(
                          e.target.checked
                            ? [...checked, source.id]
                            : checked.filter((id) => id !== source.id),
                        )
                      }
                    />
                    <Icon size={18} aria-hidden="true" />
                  </label>
                ) : (
                  <Icon size={20} aria-hidden="true" />
                )}
                <div className="source-name">
                  <h3 dir="auto">
                    {ready ? (
                      <DocumentPreview id={source.id} name={source.original_name} label={title} />
                    ) : (
                      title
                    )}
                  </h3>
                  <p>
                    {source.category && source.category + ' · '}
                    {source.source_kind === 'correction'
                      ? 'Reviewed correction'
                      : type === 'answer'
                        ? 'Question & answer'
                        : type === 'website'
                          ? 'Web page'
                          : 'Document'}{' '}
                    · Updated {new Date(source.updated_at || source.created_at).toLocaleDateString()}
                  </p>
                  {source.source_url && (
                    <a
                      href={source.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="workspace-caption"
                    >
                      {source.source_url}
                    </a>
                  )}
                  {source.error_message && (
                    <p role="alert" className="ui-error">
                      {source.error_message}
                    </p>
                  )}
                </div>
                <Badge tone={ready ? 'success' : failed ? 'danger' : 'warning'}>
                  {ready ? 'Ready' : failed ? 'Needs attention' : 'Processing'}
                </Badge>
                <span className="source-access">
                  {visibilityLoading
                    ? 'Checking access…'
                    : visibilityError
                      ? 'Visibility unavailable'
                      : publicIds.includes(source.id) && ready
                        ? 'Selected for visitors'
                        : 'Private'}
                </span>
                <div className="source-actions">
                  {ready && !guided && (
                    <Action variant="secondary" size="small" asChild>
                      <Link
                        href="/dashboard/chat"
                        onClick={() => {
                          startDraft()
                          setDocumentIds([source.id])
                        }}
                      >
                        Ask a question
                      </Link>
                    </Action>
                  )}
                  <RowActions
                    hideDanger={visibilityLoading || visibilityError || publicIds.includes(source.id)}
                    name={title}
                    danger={{
                      label: 'Remove source',
                      description: 'Remove “' + title + '” from your Library? This cannot be undone.',
                      onConfirm: async () => {
                        await deleteDocument(source.id)
                        onChanged?.()
                      },
                    }}
                  >
                    {publicIds.includes(source.id) && (
                      <DropdownMenuItem disabled>Replace or deselect before removal</DropdownMenuItem>
                    )}
                    {!guided && type === 'file' && publicIds.includes(source.id) && (
                      <DropdownMenuItem onSelect={() => setFileTarget(source)}>
                        Upload replacement file
                      </DropdownMenuItem>
                    )}
                    {source.source_url && (
                      <DropdownMenuItem
                        onSelect={() => {
                          setWebTarget(source.id)
                          setUrl(source.source_url!)
                          setWeb(true)
                        }}
                      >
                        Import a fresh copy
                      </DropdownMenuItem>
                    )}
                    {source.source_kind !== 'file' && source.question && (
                      <DropdownMenuItem
                        disabled={visibilityLoading || visibilityError || (!ready && !failed)}
                        onSelect={() => setEditing(source)}
                      >
                        {publicIds.includes(source.id) ? 'Create replacement answer' : 'Edit answer'}
                      </DropdownMenuItem>
                    )}
                    {ready && !guided && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href={'/dashboard/chatbot?source=' + encodeURIComponent(source.id)}>
                            Manage visitor access
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                  </RowActions>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Pagination offset={start} size={size} more={start + size < matching.length} go={setOffset} />
      {guided && !!documents.length && <Link href="/dashboard/knowledge">Open full Library</Link>}
      <Dialog
        open={editing !== undefined}
        onOpenChange={(open) => {
          if (!open) setEditing(undefined)
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editing
                ? publicIds.includes(editing.id)
                  ? 'Create replacement answer'
                  : 'Edit approved answer'
                : 'Add question & answer'}
            </DialogTitle>
            <DialogDescription>
              {' '}
              {editing && publicIds.includes(editing.id)
                ? 'Your current answer stays live. Save a private copy, then replace the old selection in Test & publish.'
                : 'This answer stays private until you share it with visitors.'}
            </DialogDescription>
          </DialogHeader>
          {editing !== undefined && (
            <FaqEditor
              key={editing?.id || 'new'}
              firstAnswer={guided && !documents.length}
              copy={!!editing && publicIds.includes(editing.id)}
              source={editing || undefined}
              onSaved={(id) => finishCopy(id, editing || undefined)}
              onCancel={() => setEditing(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
