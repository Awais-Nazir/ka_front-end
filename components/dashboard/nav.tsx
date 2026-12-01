'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BookOpen, Gauge, LogOut, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, Search, Settings, SquarePen } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ChatSearch } from '@/components/chat/chat-search'
import { SessionsList } from '@/components/chat/sessions-list'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'
import { useAuth } from '@/lib/auth-context'
import { useChat } from '@/lib/chat-context'

export function DashboardNav() {
  const { user, logout } = useAuth()
  const { fetchSessions, startDraft } = useChat()
  const pathname = usePathname()
  const router = useRouter()
  const mobile = useIsMobile(1024)
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const compact = collapsed && !mobile
  const toggleLabel = compact ? "Expand sidebar" : "Collapse sidebar"
  const name = user?.full_name?.trim() || user?.email || 'Account'
  const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()

  useEffect(() => { void fetchSessions() }, [fetchSessions])

  function showChat() {
    setOpen(false)
    if (pathname !== '/dashboard/chat') router.push('/dashboard/chat')
  }

  async function signOut() {
    setSigningOut(true)
    setSignOutError('')
    try {
      await logout()
      setConfirmSignOut(false)
      setOpen(false)
      router.replace('/auth/login')
    } catch {
      setSignOutError('Couldn’t sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  const panel = <aside className="workspace-panel" data-theme="sand" data-compact={compact} aria-label="Workspace sidebar">
    <div className="panel-brand">
      {!compact && <Brand/>}
      {!mobile && <button className="panel-toggle" aria-label={toggleLabel} title={toggleLabel}
        aria-expanded={!compact} onClick={() => setCollapsed(value => !value)}>
        {compact ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}
      </button>}
    </div>
    <nav className="panel-links" aria-label="Workspace navigation">
      <Link aria-label="Visitor chatbot" title="Visitor chatbot" href="/dashboard/chatbot"
        onClick={() => setOpen(false)} aria-current={pathname.startsWith('/dashboard/chatbot') ? 'page' : undefined}>
        <MessageCircle size={17}/><span>Visitor chatbot</span>
      </Link>
      <Link aria-label="Document library" title="Document library" href="/dashboard/documents"
        onClick={() => setOpen(false)} aria-current={pathname === '/dashboard/documents' ? 'page' : undefined}>
        <BookOpen size={17}/><span>Document library</span>
      </Link>
      <Link aria-label="Usage" title="Usage" href="/dashboard/usage"
        onClick={() => setOpen(false)} aria-current={pathname === '/dashboard/usage' ? 'page' : undefined}>
        <Gauge size={17}/><span>Usage</span>
      </Link>
      <Link aria-label="Settings" title="Settings" href="/dashboard/settings"
        onClick={() => setOpen(false)} aria-current={pathname.startsWith('/dashboard/settings') ? 'page' : undefined}>
        <Settings size={17}/><span>Settings</span>
      </Link>
      <div className="panel-tools">
        <button className="panel-compose" aria-label="New private chat" title="New private chat" onClick={() => { startDraft(); showChat() }}>
          <SquarePen size={16}/><span>New private chat</span>
        </button>
        <ChatSearch onChoose={showChat}>
          <button className="panel-search" aria-label="Find a private chat" title="Find a private chat"><Search size={17}/></button>
        </ChatSearch>
      </div>
    </nav>
    {!compact && <SessionsList onChoose={showChat} active={pathname === '/dashboard/chat'}/>}
    <footer className="panel-account">
      <span className="panel-avatar" aria-hidden="true">{initials}</span>
      <div><strong title={name}>{name}</strong>{user?.email && name !== user.email && <small title={user.email}>{user.email}</small>}</div>
      <AlertDialog open={confirmSignOut} onOpenChange={next => {
        if (!signingOut) { setConfirmSignOut(next); setSignOutError('') }
      }}>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon" className="panel-signout" aria-label="Sign out" title="Sign out"><LogOut size={16}/></Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of Folio?</AlertDialogTitle>
            <AlertDialogDescription>You’ll need to sign in again to open your workspace.</AlertDialogDescription>
          </AlertDialogHeader>
          {signOutError && <p className="text-sm text-destructive" role="alert">{signOutError}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={signingOut}>Stay signed in</AlertDialogCancel>
            <Button type="button" onClick={() => void signOut()} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </footer>
  </aside>

  if (!mobile) return panel
  return <header className="panel-mobile-bar" data-theme="sage">
    <Brand/>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button variant="ghost" className="h-11 gap-2"><Menu/>Workspace</Button></SheetTrigger>
      <SheetContent side="left" aria-describedby={undefined} className="workspace-drawer">
        <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
        {panel}
      </SheetContent>
    </Sheet>
  </header>
}
