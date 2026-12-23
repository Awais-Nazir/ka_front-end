'use client'
import { publishingMessage } from '@/lib/publishing'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Globe, Link2 } from 'lucide-react'
import { Badge, Button, WhatsAppMark } from '@/components/ui/system'
import { useApiClient } from '@/lib/auth-context'
import { visitorOrigin } from '@/lib/folio-seo'
import type { SetupBot } from './setup-test'

type WhatsApp = {
  enabled: boolean
  linked: boolean
  configured: boolean
  incomplete?: boolean
  issue?: boolean
}
export function ChannelStatus({
  compact = false,
  version = 0,
}: {
  compact?: boolean
  version?: number
}) {
  const api = useApiClient()
  const [bot, setBot] = useState<SetupBot>()
  const [wa, setWa] = useState<WhatsApp>()
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const c = new AbortController()
    setFailed(false)
    void api
      .get<SetupBot>('/bot', { signal: c.signal, timeout: 10000 })
      .then((r) => setBot(r.data))
      .catch(() => {
        if (!c.signal.aborted) setFailed(true)
      })
    void api
      .get<WhatsApp>('/bot/whatsapp', { signal: c.signal, timeout: 12000 })
      .then((r) => setWa(r.data))
      .catch(() => {
        if (!c.signal.aborted) setWa(undefined)
      })
    return () => c.abort()
  }, [api, retry, version])
  if (failed)
    return (
      <Button variant="secondary" onClick={() => setRetry((x) => x + 1)}>
        Retry channel status
      </Button>
    )
  if (!bot) return <p role="status">Checking channels…</p>
  const paused = bot.paused || !bot.can_publish || !bot.source_ids.length
  const enabled = !!bot.enabled && !paused
  const address =
    enabled && bot.hosted_slug
      ? new URL('/c/' + bot.hosted_slug, visitorOrigin(location.origin)).href
      : ''
  const channels = [
    {
      name: 'Chat link',
      href: '/dashboard/chatbot',
      icon: <Link2 size={18} />,
      status: enabled ? 'Live' : bot.hosted_slug ? 'Paused' : 'Set up',
    },
    {
      name: 'Website widget',
      href: '/dashboard/chatbot/website',
      icon: <Globe size={18} />,
      status: !bot.widget_enabled
        ? 'Off'
        : paused
          ? 'Paused'
          : bot.widget_last_seen_at
            ? 'Enabled'
            : 'Check installation',
    },
    {
      name: 'WhatsApp',
      href: '/dashboard/whatsapp',
      icon: <WhatsAppMark />,
      status: !wa
        ? 'Unverified'
        : wa.issue || wa.incomplete
          ? 'Needs attention'
          : !wa.configured
            ? 'Not connected'
            : wa.linked && enabled
              ? 'Enabled'
              : 'Paused',
    },
  ]
  return (
    <section className="channels-panel" aria-label="Customer channels">
      {bot.paused && !compact && <p role="status">{publishingMessage(bot.pause_reason)}</p>}
      <div className="channel-grid">
        {channels.map((c) => (
          <Link key={c.name} href={c.href}>
            {c.icon}
            {c.name}
            <Badge
              tone={
                ['Live', 'Enabled'].includes(c.status)
                  ? 'success'
                  : c.status === 'Needs attention'
                    ? 'warning'
                    : 'neutral'
              }
            >
              {c.status}
            </Badge>
          </Link>
        ))}
      </div>
      {address && (
        <div className="work-actions">
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(address)
                setMessage('Link copied')
              } catch {
                setMessage(address)
              }
            }}
          >
            Copy chat link
          </Button>
          <Button variant="tertiary" asChild>
            <a target="_blank" rel="noopener noreferrer" href={address}>
              Open chat ↗
            </a>
          </Button>
          <span role="status">{message}</span>
        </div>
      )}
      {!compact && (
        <p className="workspace-caption">
          Edit knowledge in Test &amp; publish. Pausing the chat link also pauses WhatsApp replies. The
          website widget has its own switch.
        </p>
      )}
    </section>
  )
}
