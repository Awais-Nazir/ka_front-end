'use client'
import { useEffect, useState } from 'react'
import { DownloadSimpleIcon as Download } from '@phosphor-icons/react/dist/csr/DownloadSimple'
import { WifiSlashIcon as WifiOff } from '@phosphor-icons/react/dist/csr/WifiSlash'
import { ArrowClockwiseIcon as RefreshCw } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { SystemScope } from '@/components/ui/system'
import { Button } from '@/components/ui/button'

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{outcome:string}> }
let availableInstall:InstallEvent|null=null
export function PwaLifecycle(){
 const [offline,setOffline]=useState(false)
 const [update,setUpdate]=useState(false)
 useEffect(()=>{
  const capture=(e:Event)=>{e.preventDefault();availableInstall=e as InstallEvent;window.dispatchEvent(new Event('folio-install-available'))};window.addEventListener('beforeinstallprompt',capture)
  const sync=()=>setOffline(!navigator.onLine);sync();window.addEventListener('online',sync);window.addEventListener('offline',sync)
  let active=true;const listeners=new AbortController()
  if('serviceWorker' in navigator&&(process.env.NODE_ENV==='production'||process.env.NEXT_PUBLIC_PWA_ENABLED==='1')){
   void navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(reg=>{
    if(!active)return
    const watch=()=>{const worker=reg.installing;if(!worker)return;const changed=()=>{if(active&&worker.state==='installed'&&navigator.serviceWorker.controller)setUpdate(true)};worker.addEventListener('statechange',changed,{signal:listeners.signal})}
    if(reg.waiting)setUpdate(true);reg.addEventListener('updatefound',watch,{signal:listeners.signal})
   }).catch(()=>{/* Installation is optional; ordinary online use remains available. */})
  }
  return()=>{active=false;listeners.abort();window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('online',sync);window.removeEventListener('offline',sync)}
 },[])
 if(!offline&&!update)return null
 return <SystemScope className="app-network-status" role="status">{offline?<><WifiOff size={17} aria-hidden="true"/><span>You’re offline. Changes cannot be saved until you reconnect.</span></>:<><RefreshCw size={17} aria-hidden="true"/><span>An update is ready. Save your work, then close all Folio tabs and reopen.</span></>}</SystemScope>
}

export function InstallApp(){
 const [prompt,setPrompt]=useState<InstallEvent|null>(null);const [installed,setInstalled]=useState(false);const [busy,setBusy]=useState(false);const [help,setHelp]=useState(false);const [message,setMessage]=useState('')
 useEffect(()=>{const sync=()=>setInstalled(window.matchMedia('(display-mode: standalone)').matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone));sync();setPrompt(availableInstall);const available=()=>setPrompt(availableInstall);window.addEventListener('folio-install-available',available);const capture=(e:Event)=>{e.preventDefault();setPrompt(e as InstallEvent)};const done=()=>{availableInstall=null;setInstalled(true);setPrompt(null)};window.addEventListener('beforeinstallprompt',capture);window.addEventListener('appinstalled',done);return()=>{window.removeEventListener('folio-install-available',available);window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',done)}},[])
 async function install(){if(!prompt)return;setBusy(true);setMessage('');try{await prompt.prompt();const result=await prompt.userChoice;setMessage(result.outcome==='accepted'?'Installation requested. Follow your browser’s instructions.':'You can install later from Settings.');setPrompt(null);availableInstall=null}catch{setMessage('Use your browser’s install menu, if available.')}finally{setBusy(false)}}
 return <section className="workspace-settings-section"><div><h2>Folio on your phone</h2><p>Keep Folio in reach from your home screen.</p></div>{installed?<p role="status">You’re using the installed app.</p>:<><Button type="button" variant="outline" disabled={busy} onClick={()=>prompt?void install():setHelp(v=>!v)}><Download size={16}/>{busy?'Opening…':prompt?'Install Folio':'Installation options'}</Button>{help&&<div className="workspace-install-help"><h3>iPhone or iPad</h3><p>Open Folio in Safari, use Share, then Add to Home Screen. Menu wording can vary by iOS version.</p><h3>Android or desktop</h3><p>Look for Install app or Add to Home screen in your browser menu. Installation depends on your browser and site readiness.</p><p>Internet is still required for sign-in, answers and saving changes.</p></div>}{message&&<p role="status">{message}</p>}</>}</section>
}
