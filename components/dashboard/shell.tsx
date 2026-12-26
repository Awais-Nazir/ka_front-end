"use client"

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { HouseIcon } from '@phosphor-icons/react/dist/csr/House'
import { BooksIcon } from '@phosphor-icons/react/dist/csr/Books'
import { CalendarDotsIcon } from '@phosphor-icons/react/dist/csr/CalendarDots'
import { TrayIcon } from '@phosphor-icons/react/dist/csr/Tray'
import { ChatCircleIcon } from '@phosphor-icons/react/dist/csr/ChatCircle'
import { RocketLaunchIcon } from '@phosphor-icons/react/dist/csr/RocketLaunch'
import { ChartBarIcon } from '@phosphor-icons/react/dist/csr/ChartBar'
import { GaugeIcon } from '@phosphor-icons/react/dist/csr/Gauge'
import { GearSixIcon } from '@phosphor-icons/react/dist/csr/GearSix'
import { SidebarSimpleIcon } from '@phosphor-icons/react/dist/csr/SidebarSimple'
import { ListIcon } from '@phosphor-icons/react/dist/csr/List'
import { SignOutIcon } from '@phosphor-icons/react/dist/csr/SignOut'
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { DotsThreeIcon } from '@phosphor-icons/react/dist/csr/DotsThree'
import { PencilSimpleIcon } from '@phosphor-icons/react/dist/csr/PencilSimple'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { FolioMark } from '@/components/brand'
import { useAuth } from '@/lib/auth-context'
import { useChat, type ChatSession } from '@/lib/chat-context'
import { SystemScope, Button, Input, Field, Dialog, DialogTrigger, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogClose, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, Toast, Tooltip } from '@/components/ui/system'
import { HeaderContextSlot, HeaderSlot } from '@/components/ui/system'
import { BroadcastIcon } from '@phosphor-icons/react/dist/csr/Broadcast'
import { ChatsIcon } from '@phosphor-icons/react/dist/csr/Chats'
import './shell.css'
import './workspace-controls.css'

import { WhatsAppMark as WhatsappLogoIcon } from '@/components/ui/system'

const groups = [
  { label:'Workspace', entries:[
    {title:'Home',href:'/dashboard',icon:HouseIcon},
    {title:'Inquiries',href:'/dashboard/leads',icon:TrayIcon},
    {title:'Appointments',href:'/dashboard/appointments',icon:CalendarDotsIcon},
    {title:'Visitor questions',href:'/dashboard/chatbot/questions',icon:ChatsIcon},
  ] },
  { label:'Customer chat', entries:[
    {title:'Library',href:'/dashboard/knowledge',icon:BooksIcon},
    {title:'Test & publish',href:'/dashboard/chatbot',icon:RocketLaunchIcon},
    {title:'Website setup',href:'/dashboard/chatbot/website',icon:BroadcastIcon},
  ] },
  { label:'More', entries:[
    {title:'Channels',href:'/dashboard/channels',icon:BroadcastIcon},
    {title:'WhatsApp',href:'/dashboard/whatsapp',icon:WhatsappLogoIcon},
    {title:'Private chat',href:'/dashboard/chat',icon:ChatCircleIcon},
    {title:'Insights',href:'/dashboard/insights',icon:ChartBarIcon},
    {title:'Usage & plan',href:'/dashboard/usage',icon:GaugeIcon},
    {title:'Settings',href:'/dashboard/settings',icon:GearSixIcon},
  ] },
]
const tabs = [groups[0].entries[0], groups[0].entries[1], ...groups[1].entries.slice(0,2)]
export function isWorkspaceRouteActive(path:string,href:string) {
  if(href==='/dashboard') return path===href
  if(href==='/dashboard/chatbot') return path===href
  if(href==='/dashboard/knowledge') return path===href||path==='/dashboard/documents'
  return path===href||path.startsWith(href+'/')
}

/** Presentation shared with the fictional review screen; no auth or API calls here. */
export function WorkspaceFrame({children,path,name='Account',onSignOut,chatTools,banners,preview=false}:{children:ReactNode;path:string;name?:string;onSignOut:()=>Promise<void>;chatTools?:(close:()=>void)=>ReactNode;banners?:ReactNode;preview?:boolean}) {
  const [contextSlot,setContextSlot]=useState<HTMLSpanElement|null>(null)
  const [slot,setSlot]=useState<HTMLDivElement|null>(null)
  const section=groups.flatMap(group=>group.entries).find(item=>isWorkspaceRouteActive(path,item.href))
  const nested:Record<string,string>={
    '/dashboard/leads/settings':'Form settings',
    '/dashboard/settings/business':'Business details',
    '/dashboard/settings/appearance':'Chat appearance',
    '/dashboard/settings/security':'Account security',

    '/dashboard/upgrade':'Upgrade',
  }
  const title=nested[path] || section?.title || 'Workspace'
  const mainRef=useRef<HTMLElement>(null)
  useEffect(()=>{mainRef.current?.scrollTo(0,0)},[path])
  const parent=path==='/dashboard/upgrade'?{title:'Usage & plan',href:'/dashboard/usage'}:section
  const [collapsed,setCollapsed]=useState(false)
  const [mobile,setMobile]=useState(false)
  const [confirm,setConfirm]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  useEffect(()=>{try{setCollapsed(localStorage.getItem('folio-sidebar-collapsed')==='true')}catch{}},[])
  function toggle(){setCollapsed(value=>{try{localStorage.setItem('folio-sidebar-collapsed',String(!value))}catch{}return !value})}
  async function signOut(){if(busy)return;setBusy(true);setError('');try{await onSignOut();setConfirm(false)}catch{setError('Could not sign out. Please try again.')}finally{setBusy(false)}}
  function links(compact=false){return <nav aria-label="Workspace navigation" className="app-navigation">{groups.map(group=>{const items=group.entries.map(({title,href,icon:Icon})=>{
    const link=<Link href={preview?'#workspace-preview':href} aria-label={title} aria-current={isWorkspaceRouteActive(path,href)?'page':undefined} onClick={()=>setMobile(false)}><Icon size={18} aria-hidden="true"/><span>{title}</span></Link>
    return compact?<Tooltip content={title} key={href}>{link}</Tooltip>:<span className="app-nav-item" key={href}>{link}</span>
  })
    return group.label==='More' && !compact && !(section && group.entries.includes(section)) && !mobile
      ? <details key={group.label}><summary>More tools &amp; settings</summary><section>{items}</section></details>
      : <section key={group.label}><p className="app-nav-label">{group.label}</p>{items}</section>
  })}</nav>}
  return <div className="folio-shell" data-screen={path.split('/')[2] || 'overview'} data-collapsed={collapsed}>
    <a href="#workspace-main" className="app-skip">Skip to content</a>
    <SystemScope className="app-sidebar"><div className="app-sidebar-top"><Link href={preview?'#workspace-preview':'/dashboard'} className="app-brand" aria-label="Folio home"><FolioMark size={24}/><span>Folio</span></Link><Tooltip content={collapsed?'Expand sidebar':'Collapse sidebar'}><Button variant="tertiary" size="icon" aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!collapsed} onClick={toggle}><SidebarSimpleIcon size={18} aria-hidden="true"/></Button></Tooltip></div><div className="app-sidebar-scroll">{links(collapsed)}{!collapsed&&path==="/dashboard/chat"&&chatTools?.(()=>{})}</div></SystemScope>
    <div className="app-body"><SystemScope className="app-topbar"><div className="app-topbar-leading"><Dialog open={mobile} onOpenChange={setMobile}><DialogTrigger asChild><Button variant="tertiary" size="icon" className="app-mobile-menu" aria-label="Open navigation"><ListIcon size={20} aria-hidden="true"/></Button></DialogTrigger><DialogContent className="app-mobile-drawer"><DialogHeader title="Workspace" description="Navigate your Folio workspace."/><DialogBody>{links()}{path==="/dashboard/chat"&&chatTools?.(()=>setMobile(false))}</DialogBody></DialogContent></Dialog><nav className="app-workspace-name" aria-label="Breadcrumb">
      {path!=='/dashboard'&&<Link href={preview?'#workspace-preview':'/dashboard'}>Folio</Link>}
      {nested[path]&&parent&&<Link href={preview?'#workspace-preview':parent.href}>{parent.title}</Link>}
      <h1 aria-current="page">{title}</h1>
      <span className="workspace-context-name" ref={setContextSlot}/>
    </nav>{preview&&<span className="app-preview-label">Example data</span>}</div><div className="workspace-actions" ref={setSlot}/><DropdownMenu><DropdownMenuTrigger asChild><Button variant="tertiary" className="app-account" aria-label={`Account: ${name}`}><span className="app-avatar" aria-hidden="true">{name.slice(0,1).toUpperCase()}</span><span className="app-account-name">{name}</span><CaretDownIcon size={14} aria-hidden="true"/></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem asChild><Link href={preview?'#workspace-preview':'/dashboard/settings'}><GearSixIcon size={16} aria-hidden="true"/>Account settings</Link></DropdownMenuItem><DropdownMenuSeparator/><DropdownMenuItem onSelect={()=>{setError('');setConfirm(true)}}><SignOutIcon size={16} aria-hidden="true"/>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></SystemScope>
    {banners}<main ref={mainRef} id="workspace-main" className="app-main" tabIndex={-1}><HeaderSlot.Provider value={slot}><HeaderContextSlot.Provider value={contextSlot}>{children}</HeaderContextSlot.Provider></HeaderSlot.Provider></main>
    <SystemScope className="app-tabs">
      <nav aria-label="Main">
        {tabs.map(({title,href,icon:Icon})=><Link key={href} href={preview?'#workspace-preview':href} aria-current={isWorkspaceRouteActive(path,href)?'page':undefined}>
          <Icon size={21} aria-hidden="true"/>{href==='/dashboard/chatbot'?'Publish':title}
        </Link>)}
        <button type="button" aria-haspopup="dialog" aria-expanded={mobile} aria-current={!tabs.some(tab=>isWorkspaceRouteActive(path,tab.href))?'location':undefined} onClick={()=>setMobile(true)}><ListIcon size={21} aria-hidden="true"/>More</button>
      </nav>
    </SystemScope></div>
    <Dialog open={confirm} onOpenChange={value=>{if(!busy)setConfirm(value)}}><DialogContent closeDisabled={busy} size="small"><DialogHeader title="Sign out of Folio?" description="You will need to sign in to open your workspace again."/>{error&&<DialogBody><p role="alert" className="ui-error">{error}</p></DialogBody>}<DialogFooter><DialogClose asChild><Button variant="secondary" disabled={busy}>Stay signed in</Button></DialogClose><Button loading={busy} onClick={()=>void signOut()}><SignOutIcon size={16} aria-hidden="true"/>Sign out</Button></DialogFooter></DialogContent></Dialog>
  </div>
}

function PrivateChats({close}:{close:()=>void}) {
  const {sessions,currentSessionId,isLoading,selectSession,startDraft,renameSession,deleteSession}=useChat()
  const router=useRouter()
  const [search,setSearch]=useState(false);const [query,setQuery]=useState('')
  const [action,setAction]=useState<{kind:'rename'|'delete';chat:ChatSession}|null>(null)
  const [title,setTitle]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('')
  const lastTrigger=useRef<HTMLButtonElement|null>(null)
  function choose(id?:string){if(id)void selectSession(id);else startDraft();setSearch(false);close();router.push('/dashboard/chat')}
  async function submit(event:React.FormEvent){event.preventDefault();if(!action||busy||(action.kind==='rename'&&!title.trim()))return;setBusy(true);setError('');try{if(action.kind==='rename')await renameSession(action.chat.id,title.trim());else await deleteSession(action.chat.id);setNotice(action.kind==='rename'?'Chat renamed.':'Chat deleted.');setAction(null)}catch{setError('Could not save this change. Please try again.')}finally{setBusy(false)}}
  function rows(items:ChatSession[]){return items.map(chat=><div className="app-chat-row" key={chat.id}><button type="button" aria-current={chat.id===currentSessionId?'true':undefined} title={chat.title} onClick={()=>choose(chat.id)}><ChatCircleIcon size={16} aria-hidden="true"/><span>{chat.title}</span><time dateTime={chat.updated_at||chat.created_at} suppressHydrationWarning>{new Date(chat.updated_at||chat.created_at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time></button><DropdownMenu><DropdownMenuTrigger asChild><Button variant="tertiary" size="icon" aria-label={`Options for ${chat.title}`} onClick={event=>{lastTrigger.current=event.currentTarget}}><DotsThreeIcon size={16} aria-hidden="true"/></Button></DropdownMenuTrigger><DropdownMenuContent align="end" onCloseAutoFocus={event=>{if(action)event.preventDefault()}}><DropdownMenuItem onSelect={()=>{setTitle(chat.title);setError('');setAction({kind:'rename',chat})}}><PencilSimpleIcon size={16} aria-hidden="true"/>Rename</DropdownMenuItem><DropdownMenuItem destructive onSelect={()=>{setError('');setAction({kind:'delete',chat})}}><TrashIcon size={16} aria-hidden="true"/>Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div>)}
  return <section className="app-private-chats" aria-label="Private chats"><p className="app-nav-label">Your private chats</p><Button variant="secondary" onClick={()=>choose()}><PlusIcon size={16} aria-hidden="true"/>New private chat</Button><Dialog open={search} onOpenChange={value=>{setSearch(value);setQuery('')}}><DialogTrigger asChild><Button variant="tertiary"><MagnifyingGlassIcon size={16} aria-hidden="true"/>Find a private chat</Button></DialogTrigger><DialogContent><DialogHeader title="Find a private chat" description="Search your saved chats by title."/><DialogBody><Field id="app-chat-search" label="Search chats"><Input id="app-chat-search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by title"/></Field><div className="app-chat-results">{rows(sessions.filter(chat=>chat.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())))}{!sessions.some(chat=>chat.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))&&<p className="ui-help" role="status">{isLoading?'Loading chats...':query?'No matching chats.':'No saved chats yet.'}</p>}</div></DialogBody></DialogContent></Dialog><div className="app-recent-chats">{rows(sessions.slice(0,12))}{!sessions.length&&<p className="ui-help">{isLoading?'Loading chats...':'Your saved chats will appear here.'}</p>}</div>
    <Dialog open={!!action} onOpenChange={value=>{if(!value&&!busy)setAction(null)}}><DialogContent closeDisabled={busy} onCloseAutoFocus={event=>{event.preventDefault();lastTrigger.current?.focus()}}><DialogHeader title={action?.kind==='rename'?'Rename chat':'Delete chat?'} description={action?.kind==='rename'?'Choose a clear name for this private chat.':`Deleting "${action?.chat.title||''}" permanently removes this chat and its messages.`}/><form onSubmit={submit}><DialogBody>{action?.kind==='rename'&&<Field id="app-chat-title" label="Chat title"><Input value={title} maxLength={500} disabled={busy} onChange={event=>setTitle(event.target.value)}/></Field>}{error&&<p role="alert" className="ui-error">{error}</p>}</DialogBody><DialogFooter><Button variant="secondary" disabled={busy} onClick={()=>setAction(null)}>Cancel</Button><Button type="submit" variant={action?.kind==='delete'?'destructive':'primary'} loading={busy} disabled={action?.kind==='rename'&&!title.trim()}>{action?.kind==='rename'?'Save name':'Delete chat'}</Button></DialogFooter></form></DialogContent></Dialog><Toast open={!!notice} onOpenChange={value=>{if(!value)setNotice('')}} title={notice}/>
  </section>
}

export function DashboardShell({children,banners}:{children:ReactNode;banners:ReactNode}) {
  const {user,logout}=useAuth();const {fetchSessions}=useChat();const path=usePathname();const router=useRouter()
  useEffect(()=>{if(path==='/dashboard/chat')void fetchSessions()},[fetchSessions,path])
  return <WorkspaceFrame path={path} name={user?.full_name?.trim()||user?.email||'Account'} onSignOut={async()=>{await logout();router.replace('/auth/login')}} banners={banners} chatTools={close=><PrivateChats close={close}/>}>{children}</WorkspaceFrame>
}
