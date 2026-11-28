'use client'

import { useRef, useState } from 'react'
import { ArrowUpRight, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { dashboardInput } from '@/components/dashboard/page-header'

const guides = {
  other: {
    name: 'Other website or I’m not sure',
    steps: [
      'Open your site editor and look for custom code, footer scripts, or code injection.',
      'Paste the code once in the site-wide footer scripts area. In a custom site, add it before the closing body tag in the shared layout.',
      'Save and publish your changes.',
    ],
  },
  wix: {
    name: 'Wix',
    steps: [
      'In the Wix dashboard, go to Settings → Custom Code.',
      'Choose Add Custom Code, paste the code, and name it Folio chat.',
      'Choose All pages and Body – end, then click Apply. Open your published site on its connected domain.',
    ],
    docs: 'https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site',
  },
  wordpress: {
    name: 'WordPress',
    steps: [
      'From your WordPress dashboard, install and activate WPCode if your site supports plugins.',
      'Go to Code Snippets → Header & Footer and paste the code into Footer.',
      'Save changes. If you use a site cache, clear it before checking the live page.',
    ],
    docs: 'https://wordpress.com/support/adding-code-to-headers/',
    note: 'On WordPress.com, this requires a plan that supports plugins.',
  },
  squarespace: {
    name: 'Squarespace',
    steps: [
      'Open Code Injection in your Squarespace dashboard.',
      'Paste the code in the Footer field and click Save.',
      'Open the published site to check the chat button.',
    ],
    docs: 'https://support.squarespace.com/hc/en-us/articles/205815908-Customize-parts-of-your-site-with-code-injection',
    note: 'Code Injection requires a plan that includes it.',
  },
  webflow: {
    name: 'Webflow',
    steps: [
      'Open Site settings → Custom code.',
      'Paste the code into Footer code and save.',
      'Publish to the domain you added in Folio.',
    ],
    docs: 'https://help.webflow.com/hc/en-us/articles/33961357265299-Custom-code-in-head-and-body-tags',
    note: 'Custom code requires a Webflow plan that supports it.',
  },
  shopify: {
    name: 'Shopify',
    steps: [
      'Go to Online Store → Themes. Duplicate your theme before editing.',
      'Open Edit code on the duplicate. In layout/theme.liquid, paste the code just before the closing body tag.',
      'Save and publish the updated theme. Check the live storefront.',
    ],
    docs: 'https://help.shopify.com/en/manual/online-store/extend/theme-code',
    note: 'This adds chat to your storefront pages. Shopify checkout is configured separately.',
  },
  html: {
    name: 'HTML, CSS, and JavaScript',
    steps: [
      'Open your HTML file or the layout shared by your pages.',
      'Paste the code once just before </body>.',
      'Publish the updated site.',
    ],
  },
  react: {
    name: 'React (Vite or Create React App)',
    steps: [
      'Open the HTML entry file. In Vite this is usually index.html. In Create React App it is public/index.html.',
      'Paste the code once just before </body> in that HTML file.',
      'Build and deploy the React site.',
    ],
  },
  nextApp: {
    name: 'Next.js (App Router)',
    steps: [
      'Open app/layout.tsx or app/layout.jsx. Add the import with your other imports.',
      'Place the Script component inside the root layout’s body, after the page content.',
      'Build and deploy the site.',
    ],
    docs: 'https://nextjs.org/docs/app/guides/scripts',
  },
  nextPages: {
    name: 'Next.js (Pages Router)',
    steps: [
      'Open pages/_app.tsx or pages/_app.jsx. Add the import with your other imports.',
      'Render the Script component next to the page component in the shared app layout.',
      'Build and deploy the site.',
    ],
    docs: 'https://nextjs.org/docs/pages/guides/scripts',
  },
} as const

type Platform = keyof typeof guides

export function InstallGuide({ scriptUrl, botId, host }: { scriptUrl: string; botId: string; host: string }) {
  const [platform, setPlatform] = useState<Platform>('other')
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState<'code' | 'editor' | null>(null)
  const codeField = useRef<HTMLTextAreaElement>(null)
  const guide = guides[platform]
  const next = platform === 'nextApp' || platform === 'nextPages'
  const snippet = next
    ? `// Add with your imports\nimport Script from 'next/script'\n\n// Add inside your layout’s JSX\n<Script src="${scriptUrl}" data-folio-bot="${botId}" strategy="afterInteractive" />`
    : `<script src="${scriptUrl}" data-folio-bot="${botId}" defer></script>`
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
        setPlatform(event.target.value as Platform)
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
    {'docs' in guide && <a className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline" href={guide.docs}
      target="_blank" rel="noreferrer">Open {guide.name} instructions <ArrowUpRight size={14} aria-hidden="true" /></a>}
    <textarea aria-label="Website install code" ref={codeField} rows={next ? 6 : 3} readOnly value={snippet}
      onFocus={event => event.target.select()}
      className="block w-full resize-y rounded-xl border border-input bg-background p-3 font-mono text-xs leading-relaxed" />
    <div className="flex flex-wrap gap-2">
      <Button type="button" onClick={() => void copy('code')}><Copy aria-hidden="true" />Copy website code</Button>
      <Button type="button" variant="outline" onClick={() => void copy('editor')}>Copy instructions for my web editor</Button>
    </div>
    {feedback && <p role="status" className="text-sm text-primary">{feedback}</p>}
    {manualCopy === 'editor' && <textarea aria-label="Instructions for your web editor" rows={6} readOnly value={editorInstructions}
      onFocus={event => event.target.select()} className={dashboardInput} />}
  </div>
}
