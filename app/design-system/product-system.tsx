'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CheckIcon as Check } from '@phosphor-icons/react/dist/csr/Check'
import { CaretRightIcon as ChevronRight } from '@phosphor-icons/react/dist/csr/CaretRight'
import { FileTextIcon as FileText } from '@phosphor-icons/react/dist/csr/FileText'
import { StackIcon as Layers2 } from '@phosphor-icons/react/dist/csr/Stack'
import { DotsThreeIcon as MoreHorizontal } from '@phosphor-icons/react/dist/csr/DotsThree'
import { GearSixIcon as Settings2 } from '@phosphor-icons/react/dist/csr/GearSix'
import { CursorClickIcon as SquareMousePointer } from '@phosphor-icons/react/dist/csr/CursorClick'
import { TextAaIcon as Type } from '@phosphor-icons/react/dist/csr/TextAa'
import { EyeIcon as Eye } from '@phosphor-icons/react/dist/csr/Eye'
import { DownloadSimpleIcon as Download } from '@phosphor-icons/react/dist/csr/DownloadSimple'
import { TrashIcon as Trash } from '@phosphor-icons/react/dist/csr/Trash'
import { PlusIcon as Plus } from '@phosphor-icons/react/dist/csr/Plus'
import { PencilSimpleIcon as Pencil } from '@phosphor-icons/react/dist/csr/PencilSimple'
import { FloppyDiskIcon as FloppyDisk } from '@phosphor-icons/react/dist/csr/FloppyDisk'
import {
  SystemScope, Button, Input, Textarea, Label, Field, Checkbox, Switch,
  Card, CardHeader, CardTitle, CardContent, Badge, Tabs, TabsList, TabsTrigger, TabsContent,
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogClose,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
  Tooltip, Toast, EmptyState, Skeleton, Table, PageHeader, FilterBar, NavigationButton,
} from '@/components/ui/system'
import './system.css'

const navigation = [{ id: 'foundations', label: 'Foundations', icon: Type }, { id: 'components', label: 'Components', icon: SquareMousePointer }, { id: 'workspace-pattern', label: 'Patterns', icon: Layers2 }]
const palette = [{ role: 'background', name: 'Canvas' }, { role: 'surface', name: 'Surface' }, { role: 'surface-muted', name: 'Muted' }, { role: 'foreground', name: 'Text' }, { role: 'accent', name: 'Action' }]
const files = [
  { name: 'Business overview.pdf', detail: 'PDF document · 6 pages', type: 'document', status: 'Ready', tone: 'success' as const },
  { name: 'Frequently asked questions', detail: 'Saved questions and answers', type: 'answers', status: 'Ready', tone: 'success' as const },
  { name: 'Service brochure.pdf', detail: 'PDF document · text extraction', type: 'document', status: 'Processing', tone: 'warning' as const },
]

export function ProductSystem() {
  const [section, setSection] = useState('foundations')
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [checked, setChecked] = useState(false)
  const [capture, setCapture] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [query, setQuery] = useState('')
  const [sourceType, setSourceType] = useState('all')
  const [detail, setDetail] = useState<string | null>(null)
  const [toastOpen, setToastOpen] = useState(false)
  const [toastTitle, setToastTitle] = useState('')
  const emailError = submitted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.' : undefined
  const filtered = files.filter(file => (sourceType === 'all' || sourceType === file.type) && file.name.toLowerCase().includes(query.toLowerCase()))
  function notify(title: string) { setToastTitle(title); setToastOpen(true) }
  function loadingExample() { setBusy(true); window.setTimeout(() => { setBusy(false); notify('Loading example complete') }, 1200) }

  return <SystemScope className="ds-page">
    <a className="ds-skip" href="#ds-main">Skip to content</a>
    <header className="ds-header"><Link href="/design-system" className="ds-brand">Folio <span>/ Design system</span></Link><div><Badge>Local preview</Badge><NavigationButton href="/dashboard" size="small">Open app</NavigationButton></div></header>
    <div className="ds-layout">
      <aside className="ds-sidebar"><p className="ds-nav-label">Design reference</p><nav aria-label="Design system">{navigation.map(({ id, label, icon: Icon }) => <a key={id} href={`#${id}`} onClick={() => setSection(id)} aria-current={section === id ? 'location' : undefined}><Icon size={17} aria-hidden="true"/>{label}<ChevronRight size={14} aria-hidden="true"/></a>)}</nav><div className="ds-sidebar-note"><span className="ds-neutral-dot" aria-hidden="true"/>Fresh system · v1<p>Independent tokens and components. All examples use local state.</p></div></aside>
      <main id="ds-main">
        <PageHeader title="Product design system" description="The new visual language for Folio: neutral surfaces, purposeful color and one clear next action." breadcrumbs={[{ label: 'Folio' }, { label: 'Design system' }]}/>
        <section className="ds-section" id="foundations" aria-labelledby="ds-foundation-title">
          <div className="ds-section-heading"><div><h2 id="ds-foundation-title">Foundations</h2><p>A small set of rules, applied everywhere.</p></div><span className="ds-section-index">01</span></div>
          <Card><CardHeader><CardTitle>Color roles</CardTitle><p className="ui-help">Neutral by default. Color communicates an action or a state.</p></CardHeader><CardContent><div className="ds-palette">{palette.map(item => <div key={item.role}><div className="ds-color" data-color={item.role} aria-hidden="true"/><strong>{item.name}</strong><code>--{item.role}</code></div>)}</div><div className="ds-status-palette"><span>Semantic states</span><Badge tone="success"><Check size={12} aria-hidden="true"/>Success</Badge><Badge tone="warning">Warning</Badge><Badge tone="danger">Error</Badge><Badge>Neutral</Badge></div></CardContent></Card>
          <div className="ds-grid-two">
            <Card><CardHeader><CardTitle>Typography</CardTitle><p className="ui-help">One family. Six sizes. Clear hierarchy.</p></CardHeader><CardContent><div className="ds-type-list">{[['2xl', 'Page title', '32'], ['xl', 'Section title', '24'], ['lg', 'Panel title', '20'], ['base', 'Reading text', '16'], ['sm', 'Labels & controls', '14'], ['xs', 'Metadata', '12']].map(([size, label, value]) => <div key={size}><span data-type-size={size}>{label}</span><small>{value} px</small></div>)}</div></CardContent></Card>
            <Card><CardHeader><CardTitle>Spacing & shape</CardTitle><p className="ui-help">Seven spacing steps and two corner sizes.</p></CardHeader><CardContent><div className="ds-spacing">{[4,8,12,16,24,32,48].map(value => <div key={value}><span data-space={value} aria-hidden="true"/><small>{value}</small></div>)}</div><div className="ds-radius-examples"><div><span className="ds-radius-small"/><strong>4 px</strong><p>Controls</p></div><div><span className="ds-radius-medium"/><strong>8 px</strong><p>Surfaces & overlays</p></div></div><p className="ui-help">Borders define structure. Two subtle shadow levels support raised surfaces and overlays.</p></CardContent></Card>
          </div>
        </section>
        <section className="ds-section" id="components" aria-labelledby="ds-components-title">
          <div className="ds-section-heading"><div><h2 id="ds-components-title">Components</h2><p>Fresh primitives, built on shadcn’s Radix foundation.</p></div><span className="ds-section-index">02</span></div>
          <Card><CardHeader><CardTitle>Actions</CardTitle><p className="ui-help">One primary action per task. Supporting actions remain easy to recognize.</p></CardHeader><CardContent><div className="ds-action-row"><Button loading={busy} onClick={loadingExample}>{!busy && <FloppyDisk size={16} aria-hidden="true"/>}{busy ? 'Saving…' : 'Save changes'}</Button><Button variant="secondary" onClick={() => notify('Secondary action selected')}>Secondary</Button><Button variant="tertiary" onClick={() => notify('Supporting action selected')}>Tertiary</Button><Button variant="destructive" onClick={() => notify('Destructive style preview — nothing deleted')}><Trash size={16} aria-hidden="true"/>Destructive</Button><Tooltip content="More actions"><Button variant="secondary" size="icon" aria-label="More actions" onClick={() => notify('Icon action selected')}><MoreHorizontal size={18} aria-hidden="true"/></Button></Tooltip></div><div className="ds-action-footer"><Button variant="secondary" size="small" onClick={() => notify('Small control selected')}>Small control</Button><Button disabled>Unavailable</Button><span className="ui-help">Hover · focus · press · disabled · loading</span></div></CardContent></Card>
          <Card className="ds-icon-card"><CardHeader><CardTitle>Navigation & icons</CardTitle><p className="ui-help">Right arrows move to another page; outward arrows open an external destination. Action icons describe the operation.</p></CardHeader><CardContent><div className="ds-action-row"><NavigationButton href="/dashboard">Open workspace</NavigationButton><NavigationButton href="https://phosphoricons.com" external>Icon library</NavigationButton><Button variant="tertiary" onClick={() => notify('Rename style preview — no source changed')}><Pencil size={16} aria-hidden="true"/>Rename example</Button></div></CardContent></Card>
          <div className="ds-grid-two">
            <Card><CardHeader><CardTitle>Form fields</CardTitle><p className="ui-help">Visible labels and feedback beside the field.</p></CardHeader><CardContent><form className="ds-form" noValidate onSubmit={event => { event.preventDefault(); setSubmitted(true); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) notify('Form validated — nothing sent') }}><Field id="ds-email" label="Contact email" description="Used only in this component preview." error={emailError}><Input type="email" autoComplete="off" placeholder="you@business.com" value={email} onChange={event => setEmail(event.target.value)}/></Field><Field id="ds-note" label="Additional information"><Textarea placeholder="What should your visitors know?"/></Field><Button type="submit" variant="secondary">Validate example</Button></form></CardContent></Card>
            <div className="ds-stacked-cards"><Card><CardHeader><CardTitle>Selection controls</CardTitle></CardHeader><CardContent className="ds-control-examples"><div className="ds-control-line"><Checkbox id="ds-consent" checked={checked} onCheckedChange={value => setChecked(value === true)}/><Label htmlFor="ds-consent">Allow a follow-up about this inquiry</Label></div><div className="ds-control-line ds-control-switch"><div><Label htmlFor="ds-capture">Capture inquiries</Label><p className="ui-help">{capture ? 'Enabled in this preview' : 'Disabled in this preview'}</p></div><Switch id="ds-capture" checked={capture} onCheckedChange={setCapture}/></div></CardContent></Card><Card><CardHeader><CardTitle>Loading & feedback</CardTitle></CardHeader><CardContent className="ds-feedback"><div className="ds-skeleton-row" role="status" aria-label="Example loading state"><Skeleton/><Skeleton/><Skeleton/></div><Button variant="secondary" onClick={() => notify('Changes saved in the preview')}>Show notification</Button><p className="ui-help">Feedback explains what happened without stealing focus.</p></CardContent></Card></div>
          </div>
        </section>
        <section className="ds-section" id="workspace-pattern" aria-labelledby="ds-pattern-title">
          <div className="ds-section-heading"><div><h2 id="ds-pattern-title">Workspace pattern</h2><p>How the system comes together in a working screen.</p></div><Badge>Example data</Badge></div>
          <div className="ds-workspace-preview">{detail ? <><PageHeader title={detail} headingLevel="h2" back={{ label: 'Back to knowledge', onClick: () => setDetail(null) }} description="Example source details"/><div className="ds-detail-preview"><Badge>Local preview</Badge><h3>Source information</h3><p className="ui-help">This example shows the same page header with back navigation. Return to knowledge to keep your search and filters.</p><p className="ui-help">No real document is loaded or changed.</p></div></> : <><PageHeader title="Knowledge" description="Manage the information your chatbot can use." headingLevel="h2" action={<Dialog><DialogTrigger asChild><Button><Plus size={16} aria-hidden="true"/>Add source</Button></DialogTrigger><DialogContent><DialogHeader title="Add a knowledge source" description="This is a design-system preview. No document is uploaded and no account data changes."/><DialogBody><Field id="ds-source-name" label="Source name"><Input placeholder="Business guide"/></Field></DialogBody><DialogFooter><DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose><DialogClose asChild><Button>Done</Button></DialogClose></DialogFooter></DialogContent></Dialog>}/>
            <Tabs defaultValue="sources"><TabsList aria-label="Workspace example"><TabsTrigger value="sources">Sources <span className="ds-tab-count">3</span></TabsTrigger><TabsTrigger value="inquiries">Inquiries</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList>
              <TabsContent value="sources"><FilterBar label="Filter example sources" search={{ id: 'ds-source-search', label: 'Search sources', placeholder: 'Name or document', value: query, onChange: setQuery }} filters={[{ id: 'ds-source-type', label: 'Source type', value: sourceType, onChange: setSourceType, options: [{ value:'all',label:'All types' },{ value:'document',label:'Documents' },{ value:'answers',label:'Saved answers' }] }]} onClear={() => { setQuery(''); setSourceType('all') }} resultLabel={`${filtered.length} of ${files.length} sources`}/>
                {filtered.length ? <Table label="Example knowledge sources"><thead><tr><th scope="col">Source</th><th scope="col">Status</th><th scope="col"><span className="ui-sr-only">Actions</span></th></tr></thead><tbody>{filtered.map(file => <tr key={file.name}><td><div className="ds-source-name"><FileText size={18} aria-hidden="true"/><div><strong>{file.name}</strong><p>{file.detail}</p></div></div></td><td><Badge tone={file.tone}>{file.status}</Badge></td><td><DropdownMenu><DropdownMenuTrigger asChild><Button variant="tertiary" size="icon" aria-label={`Actions for ${file.name}`}><MoreHorizontal size={18} aria-hidden="true"/></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => setDetail(file.name)}><Eye size={16} aria-hidden="true"/>Preview source</DropdownMenuItem><DropdownMenuItem onSelect={() => notify(`Download selected: ${file.name}`)}><Download size={16} aria-hidden="true"/>Download</DropdownMenuItem><DropdownMenuSeparator/><DropdownMenuItem destructive onSelect={() => notify('Remove preview selected — nothing deleted')}><Trash size={16} aria-hidden="true"/>Remove source</DropdownMenuItem></DropdownMenuContent></DropdownMenu></td></tr>)}</tbody></Table> : <EmptyState title="No matching sources" description="Try a different search or use Clear filters above."/>}<p className="ds-preview-note">Local specimen · search, filters and menus work with example records only.</p></TabsContent>
              <TabsContent value="inquiries"><EmptyState title="No inquiries yet" description="When a visitor chooses to share their details, their request appears here." action={<Button variant="secondary" onClick={() => notify('Inquiry example selected')}>Preview inquiry feedback</Button>}/></TabsContent>
              <TabsContent value="settings"><div className="ds-preview-settings"><Settings2 size={22} aria-hidden="true"/><div><h3>Configure the experience</h3><p className="ui-help">Settings belong in their own task area. This specimen does not save business settings.</p></div></div></TabsContent>
            </Tabs></>}
          </div>
        </section>
        <footer className="ds-footer"><span>Folio UI · Independent design system</span><span>No business data or AI requests</span></footer>
      </main>
    </div>
    <Toast open={toastOpen} onOpenChange={setToastOpen} title={toastTitle} description="Design-system preview only."/>
  </SystemScope>
}
