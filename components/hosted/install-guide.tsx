'use client'

import { useRef, useState } from 'react'
import { ArrowUpRight, Copy } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { dashboardInput } from '@/components/dashboard/page-header'
import { widgetEmbedCode } from '@/lib/widget'
import { widgetInstallGuidePath, widgetInstallGuides as guides, type WidgetPlatform } from '@/lib/widget-install-guides'


export function InstallGuide({ scriptUrl, botId, host }: { scriptUrl: string; botId: string; host: string }) {
  const [platform, setPlatform] = useState<WidgetPlatform>('other')
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState<'code' | 'editor' | null>(null)
  const codeField = useRef<HTMLTextAreaElement>(null)
  const guide = guides[platform]
  const next = platform === 'nextApp' || platform === 'nextPages'
  const snippet = next
    ? `// Add with your imports\nimport Script from 'next/script'\n\n// Add inside your layout’s JSX\n<Script src="${scriptUrl}" data-folio-bot="${botId}" strategy="afterInteractive" />`
    : widgetEmbedCode(scriptUrl, botId)
  const editorInstructions = [
    `Please add the Folio chat button to ${host}.`,
    ...guide.steps,
    'Open the live website and check that the chat button appears in the bottom-right corner.',
    '',
    snippet,
  ].join('\n')

  async function copy(kind: 'code' | 'editor') {
    try {
      await navigator.clipboard.writeText(kind === 'code' ? snippet : editorInstructions)
      setManualCopy(null)
      setFeedback(kind === 'code' ? 'Website code copied.' : 'Instructions copied. Paste them into a message to your web editor.')
    } catch {
      setFeedback('Select and copy the text below.')
      setManualCopy(kind)
      if (kind === 'code') codeField.current?.select()
    }
  }

  return <div className="space-y-4">
    <div>
      <label htmlFor="website-builder" className="block text-sm font-medium">How is your website built?</label>
      <select id="website-builder" value={platform} onChange={event => {
        setPlatform(event.target.value as WidgetPlatform)
        setFeedback('')
        setManualCopy(null)
      }} className={dashboardInput + ' mt-1'}>
        {Object.entries(guides).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground/85">
      {guide.steps.map(step => <li key={step} className="pl-1">{step}</li>)}
    </ol>
    {'note' in guide && <p className="text-sm text-muted-foreground">{guide.note}</p>}
    {'docs' in guide && <a className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 underline hover:decoration-2" href={guide.docs}
      target="_blank" rel="noreferrer">Open {guide.name} instructions <ArrowUpRight size={14} aria-hidden="true" /></a>}
    <textarea aria-label="Website install code" ref={codeField} rows={next ? 6 : 3} readOnly value={snippet}
      onFocus={event => event.target.select()}
      className="block w-full resize-y rounded-xl border border-input bg-background p-3 font-mono text-xs leading-relaxed" />
    <div className="flex flex-wrap gap-2">
      <Button type="button" onClick={() => void copy('code')}><Copy aria-hidden="true" />Copy website code</Button>
      <Button type="button" variant="outline" onClick={() => void copy('editor')}>Copy instructions for my web editor</Button>
    </div>
    {feedback && <p role="status" className="text-sm text-primary">{feedback}</p>}
    <Link href={widgetInstallGuidePath} className="inline-flex min-h-11 items-center gap-1 text-sm text-primary underline underline-offset-4">
      Website installation guide <ArrowUpRight size={14} aria-hidden="true" />
    </Link>
    {manualCopy === 'editor' && <textarea aria-label="Instructions for your web editor" rows={6} readOnly value={editorInstructions}
      onFocus={event => event.target.select()} className={dashboardInput} />}
  </div>
}
