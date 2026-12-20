'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BarChart3, BookOpen, Home, Inbox, Gauge, LogOut, MoreHorizontal, MessageCircle, PanelLeftClose, PanelLeftOpen, Settings, SquarePen } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ChatSearch } from '@/components/chat/chat-search'
import { SessionsList } from '@/components/chat/sessions-list'
import { Button } from '@/components/ui/button'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useAuth } from '@/lib/auth-context'
import { useChat } from '@/lib/chat-context'

const entries = [
  { title:'Overview', href:'/dashboard', icon:Home },
  { title:'Library', href:'/dashboard/knowledge', icon:BookOpen },
  { title:'Inquiries', href:'/dashboard/leads', icon:Inbox },
  { title:'Private chat', href:'/dashboard/chat', icon:MessageCircle },
  { title:'Test & publish', href:'/dashboard/chatbot', icon:MessageCircle },
  { title:'Visitor questions', href:'/dashboard/chatbot/questions', icon:MessageCircle },
  { title:'Insights', href:'/dashboard/insights', icon:BarChart3 },
  { title:'Usage & plan', href:'/dashboard/usage', icon:Gauge },
  { title:'Settings', href:'/dashboard/settings', icon:Settings },
]
export function DashboardNav(){
 const {user,logout}=useAuth(); const {fetchSessions,startDraft}=useChat();const path=usePathname();const router=useRouter()
 const [collapsed,setCollapsed]=useState(false);const [open,setOpen]=useState(false);const [confirm,setConfirm]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('')
 useEffect(()=>{try{setCollapsed(localStorage.getItem('folio-sidebar-collapsed')==='true')}catch{}},[])
 useEffect(()=>{void fetchSessions()},[fetchSessions])
 function toggle(){setCollapsed(v=>{try{localStorage.setItem('folio-sidebar-collapsed',String(!v))}catch{}return !v})}
 function active(href:string){if(href==='/dashboard')return path===href;if(href==='/dashboard/chatbot')return path.startsWith(href)&&path!=='/dashboard/chatbot/questions';if(href==='/dashboard/knowledge')return path===href||path==='/dashboard/documents';return path===href||path.startsWith(href+'/')}
 function showChat(){setOpen(false);router.push('/dashboard/chat')}
 async function signOut(){setBusy(true);setError('');try{await logout();setOpen(false);router.replace('/auth/login')}catch{setError('Couldn’t sign out. Please try again.')}finally{setBusy(false)}}
 const name=user?.full_name?.trim()||user?.email||'Account'
 const account=<div className="workspace-account"><span aria-hidden="true">{name.slice(0,1).toUpperCase()}</span><div><strong title={name}>{name}</strong><small>Account</small></div><Button type="button" variant="ghost" size="icon" aria-label="Sign out" title="Sign out" onClick={()=>{setOpen(false);setConfirm(true)}}><LogOut size={17} aria-hidden="true"/></Button></div>
 const signOutDialog=<AlertDialog open={confirm} onOpenChange={next=>{if(!busy){setConfirm(next);setError('')}}}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Sign out of Folio?</AlertDialogTitle><AlertDialogDescription>You’ll need to sign in to open your workspace again.</AlertDialogDescription></AlertDialogHeader>{error&&<p role="alert">{error}</p>}<AlertDialogFooter><AlertDialogCancel disabled={busy}>Stay signed in</AlertDialogCancel><Button type="button" disabled={busy} onClick={()=>void signOut()}>{busy?'Signing out…':'Sign out'}</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
 const links=<nav className="workspace-links" aria-label="Workspace navigation">{entries.map(({title,href,icon:Icon})=><Link key={href} href={href} title={title} aria-label={title} aria-current={active(href)?'page':undefined} onClick={()=>setOpen(false)}><Icon size={18} aria-hidden="true"/><span>{title}</span></Link>)}</nav>
 const privateChats=<div className="workspace-private"><div className="workspace-links"><button type="button" onClick={()=>{startDraft();showChat()}} title="New private chat"><SquarePen size={18} aria-hidden="true"/>New private chat</button><ChatSearch onChoose={showChat}><button type="button">Find a private chat</button></ChatSearch></div><SessionsList onChoose={showChat} active={path==='/dashboard/chat'}/></div>
 return <>{signOutDialog}<aside className="workspace-sidebar" data-compact={collapsed} aria-label="Workspace sidebar"><div className="workspace-sidebar-head">{!collapsed&&<Brand href="/dashboard"/>}<button type="button" aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} title={collapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!collapsed} onClick={toggle}>{collapsed?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}</button></div>{links}{!collapsed&&privateChats}{account}</aside><nav className="workspace-mobile-nav" aria-label="Main navigation">{entries.slice(0,3).map(({title,href,icon:Icon})=><Link key={href} href={href} aria-current={active(href)?'page':undefined}><Icon size={20} aria-hidden="true"/>{title}</Link>)}<Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><button type="button" data-active={entries.slice(3).some(e=>active(e.href))||path==='/dashboard/chat'}><MoreHorizontal size={20} aria-hidden="true"/>More</button></SheetTrigger><SheetContent side="bottom" className="workspace-more max-h-[85dvh]" aria-describedby={undefined}><SheetTitle>Workspace</SheetTitle>{links}{privateChats}{account}</SheetContent></Sheet></nav></>
}
