'use client'

import { useEffect, useRef, useState } from 'react'
import { DownloadSimpleIcon } from '@phosphor-icons/react/dist/csr/DownloadSimple'
import { ArrowClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { DotsThreeIcon } from '@phosphor-icons/react/dist/csr/DotsThree'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle'
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple'
import { PhoneIcon } from '@phosphor-icons/react/dist/csr/Phone'
import { ShieldCheckIcon } from '@phosphor-icons/react/dist/csr/ShieldCheck'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { BrowserIcon } from '@phosphor-icons/react/dist/csr/Browser'
import { LinkSimpleIcon } from '@phosphor-icons/react/dist/csr/LinkSimple'
import { QuestionIcon } from '@phosphor-icons/react/dist/csr/Question'
import {
  SystemScope,
  Button,
  Badge,
  PageHeader,
  NavigationButton,
  FilterBar,
  Table,
  EmptyState,
  Skeleton,
  Tooltip,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  Toast,
} from '@/components/ui/system'
import './inquiries.css'

import { WhatsAppMark as WhatsappLogoIcon } from '@/components/ui/system'
export type Lead = {
  owner_note?: string
  remind_at?: string | null
  stage?: string
  source_channel?: 'hosted' | 'widget' | 'whatsapp' | null
  source_origin?: string | null
  answers?: { id: string; label: string; answer: string }[]
  id: string
  name: string
  email?: string
  phone?: string
  message?: string
  created_at: string
  expires_at?: string
  consented_at?: string
  needs_follow_up: boolean
}
export type InquirySummary = { leads: number; leads_to_follow_up: number }
export const channelLabel = (channel?: string | null) =>
  channel === 'whatsapp'
    ? 'WhatsApp'
    : channel === 'hosted'
      ? 'Hosted chat'
      : channel === 'widget'
        ? 'Website widget'
        : 'Origin unavailable'
export function filterInquiries(leads: Lead[], query: string, status: string, channel: string) {
  return leads.filter(
    (lead) =>
      (channel === 'all' ||
        (channel === 'unknown' ? !lead.source_channel : lead.source_channel === channel)) &&
      (status === 'all' || (status === 'pending' ? lead.needs_follow_up : !lead.needs_follow_up)) &&
      [
        lead.name,
        lead.email,
        lead.phone,
        lead.message,
        ...(lead.answers || []).flatMap((answer) => [answer.label, answer.answer]),
      ].some((value) => value?.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),
  )
}
function SourceBadge({ channel }: { channel: Lead['source_channel'] }) {
  const Icon =
    channel === 'whatsapp'
      ? WhatsappLogoIcon
      : channel === 'widget'
        ? BrowserIcon
        : channel === 'hosted'
          ? LinkSimpleIcon
          : QuestionIcon
  return (
    <Badge>
      <Icon size={14} aria-hidden="true" />
      {channelLabel(channel)}
    </Badge>
  )
}
function SubmittedTime({ value }: { value: string }) {
  return (
    <time dateTime={value} suppressHydrationWarning>
      {new Date(value).toLocaleString()}
    </time>
  )
}

export type InquiryViewProps = {
  page?: {
    pending: number
    total: number
    matched: number
    due: number
    checked: string[]
    toggle: (id: string) => void
    exportCsv: (mode: string) => void
    pager: React.ReactNode
  }
  leads: Lead[]
  loading: boolean
  changing: boolean
  exporting: boolean
  error: string
  notice: string
  query: string
  status: string
  channel: string
  selected: string | null
  summary?: InquirySummary
  capture?: boolean
  summaryError?: boolean
  onSummaryRetry: () => void
  onUpdate: (values: Record<string, string | null>) => void
  onRefresh: () => void
  onExport: () => void
  onChange: (lead: Lead, remove?: boolean, details?: Partial<Lead>) => Promise<boolean>
  onDismissNotice: () => void
  preview?: boolean
}
export function InquiriesView({
  page,
  leads,
  loading,
  changing,
  exporting,
  error,
  notice,
  query,
  status,
  channel,
  selected,
  summary,
  capture,
  summaryError,
  onSummaryRetry,
  onUpdate,
  onRefresh,
  onExport,
  onChange,
  onDismissNotice,
  preview = false,
}: InquiryViewProps) {
  const matching = page ? leads : filterInquiries(leads, query, status, channel)
  const active = selected ? leads.find((lead) => lead.id === selected) : matching[0]
  const [copied, setCopied] = useState<{ id: string; message: string }>()
  const [deleting, setDeleting] = useState<Lead | null>(null)
  const back = useRef<HTMLButtonElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const previousSelection = useRef(selected)
  useEffect(() => {
    if (selected && window.matchMedia('(max-width:767px)').matches) {
      back.current?.focus({ preventScroll: true })
      document.getElementById('workspace-main')?.scrollTo({ top: 0 })
    } else if (previousSelection.current && !selected && window.matchMedia('(max-width:767px)').matches)
      document.getElementById('inquiry-search')?.focus()
    previousSelection.current = selected
  }, [selected])
  async function remove() {
    if (!deleting || changing) return
    if (await onChange(deleting, true)) {
      setDeleting(null)
      window.setTimeout(() => document.getElementById('inquiry-search')?.focus(), 0)
    }
  }
  const setupHref = preview ? '#workspace-preview' : '/dashboard/leads/settings'
  const pendingCount = page?.pending ?? leads.filter((lead) => lead.needs_follow_up).length
  const currentStatus = active?.needs_follow_up ? 'Needs follow-up' : 'Handled'
  return (
    <SystemScope
      className="inquiries-page"
      data-detail={!!selected}
      id={preview ? 'workspace-preview' : undefined}
    >
      <PageHeader
        title="Inquiries"
        action={<NavigationButton href={setupHref}>Form settings</NavigationButton>}
      />
      <div className="inquiries-content">
        {summaryError && (
          <div className="inquiries-alert" role="alert">
            <p>Summary unavailable. Your inquiry list is below.</p>
            <Button variant="secondary" size="small" onClick={onSummaryRetry}>
              Retry summary
            </Button>
          </div>
        )}
        <div className="inbox-status" role="group" aria-label="Filter by follow-up status">
          {(
            [
              ['all', 'All', page?.total ?? leads.length],
              ['pending', 'Needs follow-up', pendingCount],
              ['handled', 'Handled', (page?.total ?? leads.length) - pendingCount],
            ] as const
          ).map(([key, label, count]) => (
            <Button
              key={key}
              variant="tertiary"
              aria-pressed={status === key}
              onClick={() => onUpdate({ status: key === 'all' ? null : key, lead: null })}
            >
              {label}
              {!loading && !error && <Badge>{count}</Badge>}
            </Button>
          ))}
          {page && (
            <select
              aria-label="Follow-up stage"
              value={['due', 'contacted', 'waiting', 'closed'].includes(status) ? status : ''}
              onChange={(e) => onUpdate({ status: e.target.value || null, lead: null })}
            >
              <option value="">Other views</option>
              <option value="due">Reminders due ({page.due})</option>
              <option value="contacted">Contacted</option>
              <option value="waiting">Waiting for reply</option>
              <option value="closed">Closed</option>
            </select>
          )}
          {capture !== undefined && (
            <a href={setupHref}>
              Capture form{' '}
              <Badge tone={capture ? 'success' : 'neutral'}>{capture ? 'Enabled' : 'Disabled'}</Badge>
            </a>
          )}
        </div>
        <section className="inquiries-surface" aria-label="Submitted inquiries">
          {(loading ||
            !!leads.length ||
            !!summary?.leads ||
            !!error ||
            !!query ||
            status !== 'all' ||
            channel !== 'all') && (
            <div className="inquiries-toolbar">
              <span className="ui-help">
                Search all unexpired inquiries.{' '}
                {page
                  ? 'Choose which contacts to export.'
                  : 'CSV includes all retained inquiries by default.'}
              </span>
              <div className="inquiries-toolbar-actions">
                {page && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" disabled={exporting}>
                        <DownloadSimpleIcon size={16} aria-hidden="true" />
                        Export CSV
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem disabled={!page.total} onSelect={onExport}>
                        All retained inquiries ({page.total})
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={!page.matched}
                        onSelect={() => page.exportCsv('filtered')}
                      >
                        Filtered results ({page.matched})
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={!page.checked.length}
                        onSelect={() => page.exportCsv('selected')}
                      >
                        Selected ({page.checked.length})
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                {!page && (
                  <Tooltip content="Export all retained inquiries">
                    <Button
                      className="inquiries-export"
                      variant="secondary"
                      aria-label={exporting ? 'Exporting CSV' : 'Export CSV'}
                      loading={exporting}
                      onClick={onExport}
                    >
                      <DownloadSimpleIcon size={16} aria-hidden="true" />
                      <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
                    </Button>
                  </Tooltip>
                )}
                <Tooltip content="Refresh inquiries">
                  <Button
                    variant="tertiary"
                    size="icon"
                    aria-label="Refresh inquiries"
                    disabled={loading || changing}
                    onClick={onRefresh}
                  >
                    <ArrowClockwiseIcon size={18} aria-hidden="true" />
                  </Button>
                </Tooltip>
              </div>
            </div>
          )}
          {(!!leads.length || !!query || channel !== 'all') && (
            <div className="inquiries-filter-wrap">
              <FilterBar
                compactOnMobile
                label="Filter inquiries"
                search={{
                  id: 'inquiry-search',
                  label: 'Search inquiries',
                  placeholder: 'Search inquiries',
                  value: query,
                  onChange: (value) => onUpdate({ q: value || null, lead: null }),
                }}
                filters={[
                  {
                    id: 'inquiry-channel',
                    label: 'Capture channel',
                    value: channel,
                    onChange: (value) =>
                      onUpdate({ channel: value === 'all' ? null : value, lead: null }),
                    options: [
                      { value: 'all', label: 'All channels' },
                      { value: 'hosted', label: 'Hosted chat' },
                      { value: 'widget', label: 'Website widget' },
                      { value: 'whatsapp', label: 'WhatsApp' },
                      { value: 'unknown', label: 'Origin unavailable' },
                    ],
                  },
                ]}
                onClear={() => onUpdate({ q: null, channel: null, lead: null })}
                resultLabel={
                  loading
                    ? 'Loading inquiries...'
                    : page
                      ? page.matched + ' matching inquiries'
                      : `${matching.length} of ${leads.length} loaded inquiries`
                }
              />
            </div>
          )}
          {error && (
            <div className="inquiries-alert" role="alert">
              <p>{error}</p>
              <Button variant="secondary" disabled={loading || changing} onClick={onRefresh}>
                Retry
              </Button>
            </div>
          )}
          {loading ? (
            <div className="inquiries-loading" role="status" aria-label="Loading inquiries">
              <Skeleton />
              <Skeleton />
              <Skeleton />
            </div>
          ) : error && !leads.length ? (
            <EmptyState
              title="Inquiries unavailable"
              description="Use Retry above to load your inbox."
            />
          ) : !matching.length && !selected ? (
            <EmptyState
              title={
                leads.length || query || status !== 'all' || channel !== 'all'
                  ? 'No matching inquiries'
                  : 'No inquiries yet'
              }
              description={
                leads.length || query || status !== 'all' || channel !== 'all'
                  ? 'Try another search or select a different status.'
                  : capture === false
                    ? 'Enable the capture form so visitors can share their contact details.'
                    : 'Visitors who choose to share their contact details will appear here.'
              }
              action={
                !leads.length && !query && status === 'all' && channel === 'all' ? (
                  <NavigationButton href={setupHref}>Configure capture form</NavigationButton>
                ) : undefined
              }
            />
          ) : (
            <div className="inquiries-split" data-detail={!!selected}>
              <div className="inquiries-list">
                <Table label="Inquiry list">
                  <thead>
                    <tr>
                      <th scope="col">Visitor</th>
                      <th scope="col">Source & status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matching.map((lead) => (
                      <tr key={lead.id} data-selected={active?.id === lead.id}>
                        <td>
                          {page && (
                            <input
                              type="checkbox"
                              aria-label={'Select ' + lead.name}
                              checked={page.checked.includes(lead.id)}
                              onChange={() => page.toggle(lead.id)}
                            />
                          )}
                          <button
                            type="button"
                            className="inquiry-open"
                            aria-label={`Open inquiry from ${lead.name || 'visitor'}`}
                            aria-current={active?.id === lead.id ? 'true' : undefined}
                            onClick={() => onUpdate({ lead: lead.id })}
                          >
                            <strong dir="auto">{lead.name || 'Visitor request'}</strong>
                            <span className="inquiry-list-message" dir="auto">
                              {lead.message || lead.email || lead.phone || 'Contact details submitted'}
                            </span>
                            <SubmittedTime value={lead.created_at} />
                          </button>
                        </td>
                        <td>
                          <div className="inquiry-row-meta">
                            <SourceBadge channel={lead.source_channel} />
                            <Badge tone={lead.needs_follow_up ? 'neutral' : 'success'}>
                              {lead.remind_at && Date.parse(lead.remind_at) <= Date.now()
                                ? 'Reminder due'
                                : lead.stage === 'waiting'
                                  ? 'Waiting for reply'
                                  : lead.stage === 'contacted'
                                    ? 'Contacted'
                                    : lead.stage === 'closed'
                                      ? 'Closed'
                                      : lead.needs_follow_up
                                        ? 'Needs follow-up'
                                        : 'Handled'}
                            </Badge>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <section className="inquiry-detail" aria-label="Selected inquiry">
                <Button
                  ref={back}
                  variant="tertiary"
                  className="inquiry-mobile-back"
                  onClick={() => onUpdate({ lead: null })}
                >
                  <ArrowLeftIcon size={16} aria-hidden="true" />
                  All inquiries
                </Button>
                {active ? (
                  <>
                    <div className="inquiry-detail-top">
                      <Badge tone={active.needs_follow_up ? 'neutral' : 'success'}>
                        {currentStatus}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            ref={menuTrigger}
                            variant="tertiary"
                            size="icon"
                            aria-label="More inquiry actions"
                            disabled={changing}
                          >
                            <DotsThreeIcon size={18} aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          onCloseAutoFocus={(event) => {
                            if (deleting) event.preventDefault()
                          }}
                        >
                          <DropdownMenuItem destructive onSelect={() => setDeleting(active)}>
                            <TrashIcon size={16} aria-hidden="true" />
                            Delete inquiry
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <h2 dir="auto">{active.name || 'Visitor request'}</h2>
                    <p className="inquiry-submitted">
                      Submitted <SubmittedTime value={active.created_at} />
                      {active.expires_at && (
                        <>
                          {' '}
                          · Expires <SubmittedTime value={active.expires_at} />
                        </>
                      )}
                    </p>
                    {active.expires_at && Date.parse(active.expires_at) - Date.now() < 86400000 && (
                      <p className="ui-help">
                        Expires within 24 hours. Save any details you still need.
                      </p>
                    )}
                    <div className="inquiry-contact">
                      {active.email && (
                        <a href={'mailto:' + active.email}>
                          <EnvelopeSimpleIcon size={16} aria-hidden="true" />
                          <span>{active.email}</span>
                        </a>
                      )}
                      {active.phone && (
                        <a href={'tel:' + active.phone}>
                          <PhoneIcon size={16} aria-hidden="true" />
                          <span>{active.phone}</span>
                        </a>
                      )}
                    </div>
                    {(active.email || active.phone) && (
                      <div>
                        <Button
                          variant="tertiary"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                [active.email, active.phone].filter(Boolean).join('\n'),
                              )
                              setCopied({ id: active.id, message: 'Contact copied' })
                            } catch {
                              setCopied({
                                id: active.id,
                                message: 'Select the contact above to copy it manually.',
                              })
                            }
                          }}
                        >
                          Copy contact
                        </Button>
                        {copied?.id === active.id && <span role="status">{copied.message}</span>}
                      </div>
                    )}
                    <div className="inquiry-detail-actions">
                      {active.email && (
                        <Button asChild>
                          <a href={'mailto:' + active.email}>
                            <EnvelopeSimpleIcon size={16} aria-hidden="true" />
                            Reply by email
                            <ArrowRightIcon size={16} aria-hidden="true" />
                          </a>
                        </Button>
                      )}
                      <Button
                        variant={active.email ? 'secondary' : 'primary'}
                        loading={changing}
                        onClick={() => void onChange(active)}
                      >
                        {active.needs_follow_up ? (
                          <CheckCircleIcon size={16} aria-hidden="true" />
                        ) : (
                          <ArrowCounterClockwiseIcon size={16} aria-hidden="true" />
                        )}
                        {changing
                          ? 'Saving...'
                          : active.needs_follow_up
                            ? 'Mark handled'
                            : 'Reopen inquiry'}
                      </Button>
                    </div>
                    {active.email && (
                      <p className="ui-help">Opens your email app. Folio does not send the email.</p>
                    )}
                    <div className="inquiry-message">
                      <h3>Visitor's request</h3>
                      <p dir="auto">{active.message || 'No message was provided.'}</p>
                    </div>
                    {!!active.answers?.length && (
                      <dl className="inquiry-answers">
                        {active.answers.map((answer) => (
                          <div key={answer.id}>
                            <dt dir="auto">{answer.label}</dt>
                            <dd dir="auto">{answer.answer}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {page && (
                      <FollowupEditor
                        key={active.id}
                        lead={active}
                        busy={changing}
                        save={(details) => onChange(active, false, details)}
                      />
                    )}
                    <div className="inquiry-provenance">
                      <SourceBadge channel={active.source_channel} />
                      {active.source_channel === 'widget' && active.source_origin && (
                        <p>{active.source_origin}</p>
                      )}
                      <p>
                        <ShieldCheckIcon size={16} aria-hidden="true" />
                        {active.consented_at
                          ? 'Contact details shared with consent.'
                          : 'Consent timestamp unavailable for this record.'}
                      </p>
                      <p>Visitor-provided details; not verified.</p>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title="Inquiry unavailable"
                    description="It may have expired or been removed."
                    action={
                      <Button variant="secondary" onClick={() => onUpdate({ lead: null })}>
                        Back to inbox
                      </Button>
                    }
                  />
                )}
              </section>
            </div>
          )}
          {page?.pager}
          {!!leads.length && (
            <p className="inquiries-footnote">
              Export before expiry and keep downloaded contact details secure.
            </p>
          )}
        </section>
      </div>
      <Toast
        open={!!notice}
        onOpenChange={(open) => {
          if (!open) onDismissNotice()
        }}
        title={notice}
      />
      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !changing) setDeleting(null)
        }}
      >
        <DialogContent
          size="small"
          closeDisabled={changing}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            menuTrigger.current?.focus()
          }}
        >
          <DialogHeader
            title="Delete inquiry?"
            description={`This permanently removes ${deleting?.name || 'the visitor'}'s contact details and message from your inbox.`}
          />
          {error && (
            <DialogBody>
              <p role="alert" className="ui-error">
                {error}
              </p>
            </DialogBody>
          )}
          <DialogFooter>
            <Button variant="secondary" disabled={changing} onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="destructive" loading={changing} onClick={() => void remove()}>
              <TrashIcon size={16} aria-hidden="true" />
              Delete inquiry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SystemScope>
  )
}

function FollowupEditor({
  lead,
  busy,
  save,
}: {
  lead: Lead
  busy: boolean
  save: (details: Partial<Lead>) => Promise<boolean>
}) {
  const date = lead.remind_at ? new Date(lead.remind_at) : undefined
  return (
    <details className="followup-editor">
      <summary>Notes &amp; reminders {date ? ' · ' + date.toLocaleString() : ''}</summary>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          const values = new FormData(e.currentTarget)
          const time = String(values.get('reminder'))
          const stage = String(values.get('stage'))
          void save({
            stage,
            needs_follow_up: !['resolved', 'closed'].includes(stage),
            owner_note: String(values.get('note')),
            remind_at: time ? new Date(time).toISOString() : null,
          })
        }}
      >
        <label>
          Stage
          <select name="stage" defaultValue={lead.stage}>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="waiting">Waiting for reply</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <label>
          Private note
          <textarea name="note" maxLength={1000} defaultValue={lead.owner_note || ''} />
        </label>
        <label>
          Remind me in Folio
          <input
            type="datetime-local"
            name="reminder"
            defaultValue={
              date && date.getTime() > Date.now()
                ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                : ''
            }
          />
        </label>
        <p className="ui-help">
          Reminders appear in the inbox until resolved or expired. Notes expire with the inquiry.
        </p>
        <Button variant="secondary" type="submit" disabled={busy}>
          Save follow-up
        </Button>
      </form>
    </details>
  )
}
