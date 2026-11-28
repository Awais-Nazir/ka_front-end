'use client'

import { useId, useRef, useState } from 'react'
import { Globe2, Link2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ChatProfile } from '@/lib/hosted'
import { widgetColor, widgetInk, type WidgetAccent, type WidgetIcon } from '@/lib/widget'
import { HostedConversation } from './conversation'
import { WidgetGlyph } from './widget-glyph'

export function AppearancePreview({ profile, accent, icon, host }: {
  profile: ChatProfile; accent: WidgetAccent; icon: WidgetIcon; host: string | null
}) {
  const [surface, setSurface] = useState<'website' | 'link'>('website')
  const [open, setOpen] = useState(true)
  const launch = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const color = widgetColor(accent)
  const sample = {
    ...profile,
    display_name: profile.display_name.trim() || 'Visitor chat',
    greeting: profile.greeting.trim() || 'Hi! How can I help?',
    fallback_message: profile.fallback_message.trim() || 'Please contact the business directly.',
  }
  function close() {
    setOpen(false)
    launch.current?.focus()
  }

  return <section id="chat-theme-preview" tabIndex={-1} className="scroll-mt-4 space-y-3 border-t border-border pt-5" aria-label="Chat theme previews">
    <div>
      <h3 className="font-semibold">Live preview</h3>
      <p className="mt-1 text-sm text-muted-foreground">Try the chat on a sample website or as a standalone page. Preview messages show your fallback and use no allowance.</p>
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Choose preview">
      <Button type="button" variant={surface === 'website' ? 'secondary' : 'ghost'} aria-pressed={surface === 'website'}
        onClick={() => setSurface('website')}><Globe2 aria-hidden="true" />Website widget</Button>
      <Button type="button" variant={surface === 'link' ? 'secondary' : 'ghost'} aria-pressed={surface === 'link'}
        onClick={() => setSurface('link')}><Link2 aria-hidden="true" />Shareable link</Button>
    </div>
    {surface === 'website' ? <div className="overflow-hidden rounded-xl border bg-background"
      onKeyDown={event => { if (event.key === 'Escape' && open) close() }}>
      <div className="flex items-center gap-2 border-b bg-muted px-3 py-2.5 text-xs text-muted-foreground">
        <Globe2 size={15} className="shrink-0" aria-hidden="true" /><span className="min-w-0 truncate">{host || 'Example website'}</span>
      </div>
      <div className="relative h-[min(680px,78dvh)] min-h-[400px]">
        <div className="space-y-3 p-5" aria-hidden="true">
          <div className="h-3 w-29 rounded-full bg-muted" />
          <div className="h-2 w-4/5 max-w-sm rounded-full bg-muted" />
          <div className="h-2 w-2/3 max-w-xs rounded-full bg-muted" />
        </div>
        {open && <div id={panelId} className="absolute inset-x-3 top-3 bottom-20 ml-auto flex max-w-[420px] flex-col overflow-hidden rounded-[20px] border bg-card shadow-lg sm:right-4">
          <HostedConversation sample={sample} accent={accent} icon={icon} embedded onClose={close} />
        </div>}
        <button ref={launch} type="button" className="absolute right-3 bottom-3 grid size-14 place-items-center rounded-full border border-border/60 shadow-md transition-shadow hover:shadow-lg motion-reduce:transition-none sm:right-4 sm:bottom-4"
          style={{ backgroundColor: color, color: widgetInk(color) }} aria-expanded={open}
          aria-controls={open ? panelId : undefined} aria-label={open ? 'Close widget preview' : 'Open widget preview'}
          onClick={() => setOpen(value => !value)}>
          {open ? <X size={23} aria-hidden="true" /> : <WidgetGlyph icon={icon} />}
        </button>
      </div>
    </div> : <div className="rounded-xl border bg-background p-2 sm:p-4">
      <HostedConversation sample={sample} accent={accent} icon={icon} />
    </div>}
  </section>
}
