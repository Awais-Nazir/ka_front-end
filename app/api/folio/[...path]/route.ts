import {NextRequest,NextResponse} from 'next/server'
import {cookieOptions,disabled,previewConfig,privateHeaders,proofFor,same,validToken} from '@/lib/owned-auth-server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
async function relay(request:NextRequest,context:{params:Promise<{path:string[]}>}){
  const config=previewConfig();if(!config?.product)return disabled()
  const fail=(status:number)=>NextResponse.json({message:status===401?'Please sign in again':'Invalid request'},{status,headers:privateHeaders})
  const token=request.cookies.get(config.session)?.value
  if(!validToken(token,'fs'))return fail(401)
  const{path}=await context.params
  // Fixed server origin, normalized segments, no arbitrary URLs or auth bypass routes.
  if(!path.length||path.some(part=>!/^[A-Za-z0-9_.-]+$/.test(part)||part==='.'||part==='..')||
    ['owned-preview','webhooks','internal','hosted','widget'].includes(path[0])||path[0]==='auth'&&path.slice(1).join('/')!=='me')return fail(404)
  const unsafe=!['GET','HEAD','OPTIONS'].includes(request.method)
  const proof=request.headers.get('x-folio-csrf')||''
  if(unsafe&&(request.headers.get('origin')!==config.origin||!same(proof,proofFor(token!))))return fail(403)
  const upstream=new URL(config.api);upstream.pathname='/api/v1/'+path.join('/');upstream.search=request.nextUrl.search
  const headers=new Headers({'Authorization':'Bearer '+token,'x-folio-auth-gateway':config.secret})
  for(const name of ['content-type','accept','x-timezone','x-folio-time-zone','range','if-none-match']){const value=request.headers.get(name);if(value)headers.set(name,value)}
  if(unsafe){headers.set('origin',config.origin);headers.set('x-folio-csrf',proof)}
  try{
    const init:RequestInit&{duplex?:'half'}={method:request.method,headers,redirect:'manual',cache:'no-store',signal:request.signal}
    if(unsafe&&request.body){init.body=request.body;init.duplex='half'}
    const upstreamResponse=await fetch(upstream,init)
    if(upstreamResponse.status>=300&&upstreamResponse.status<400)return fail(502)
    const outgoing=new Headers(privateHeaders)
    for(const name of ['content-type','content-disposition','content-range','accept-ranges','etag','retry-after']){const value=upstreamResponse.headers.get(name);if(value)outgoing.set(name,value)}
    const response=new NextResponse(upstreamResponse.body,{status:upstreamResponse.status,headers:outgoing})
    if(upstreamResponse.status===401)response.cookies.set(config.session,'',cookieOptions(config,0))
    return response
  }catch{return fail(502)}
}
export{relay as GET,relay as HEAD,relay as POST,relay as PUT,relay as PATCH,relay as DELETE}
