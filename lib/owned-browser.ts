'use client'
// Coalesce simultaneous provider/form startup requests. Both must observe the same
// first anonymous CSRF cookie; competing Set-Cookie responses must not race.
let pending:Promise<Response>|null=null
export function readOwnedSession():Promise<Response>{
 if(!pending)pending=fetch('/api/auth/session',{cache:'no-store',headers:{'x-folio-time-zone':Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}}).finally(()=>{pending=null})
 return pending.then(response=>response.clone())
}
