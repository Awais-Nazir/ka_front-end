'use client'
import {readOwnedSession} from '@/lib/owned-browser'
import {useCallback,useEffect,useRef,useState} from 'react'
import {AuthContext,type User} from './auth-context'
export function OwnedAuthProvider({children}:{children:React.ReactNode}){
  const[user,setUser]=useState<User|null>(null),[isLoading,setLoading]=useState(true),[authError,setError]=useState<string>()
  const proof=useRef<string|null>(null),channel=useRef<BroadcastChannel|null>(null)
  const refresh=useCallback(async()=>{
    try{
      const response=await readOwnedSession()
      if(!response.ok)throw Error()
      const data=await response.json();proof.current=data.proof;setUser(data.user);setError(undefined)
      return data.user?data.proof as string:null
    }catch{setError('Account connection interrupted. Retry when your connection returns.');return null}
    finally{setLoading(false)}
  },[])
  useEffect(()=>{
    for(const key of ['access_token','refresh_token','user'])localStorage.removeItem(key)
    void refresh()
    const sync=()=>{if(document.visibilityState==='visible')void refresh()}
    const bus=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('folio-auth'):null
    channel.current=bus;if(bus)bus.onmessage=()=>void refresh()
    const timer=setInterval(sync,60000)
    window.addEventListener('focus',sync);window.addEventListener('folio-auth-changed',sync);document.addEventListener('visibilitychange',sync)
    return()=>{bus?.close();clearInterval(timer);window.removeEventListener('focus',sync);window.removeEventListener('folio-auth-changed',sync);document.removeEventListener('visibilitychange',sync)}
  },[refresh])
  const getToken=useCallback(async(force=false)=>force||!proof.current?refresh():proof.current,[refresh])
  const logout=useCallback(async()=>{
    const response=await fetch('/api/auth/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout',proof:proof.current})})
    const result=await response.json();if(!response.ok||!result.ok)throw Error('Could not sign out. Please retry.')
    proof.current=null;setUser(null);channel.current?.postMessage('changed');window.location.assign('/auth/login')
  },[])
  const redirected=async()=>{throw Error('Use the secure sign-in form.')}
  return <AuthContext.Provider value={{user,isLoading,isAuthenticated:!!user,authError,getToken,logout,login:redirected,register:redirected}}><div key={user?.id||'guest'} className="contents">{children}</div></AuthContext.Provider>
}
