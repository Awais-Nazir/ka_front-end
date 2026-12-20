import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { clientBucket, callPreview, cookieOptions, disabled, previewConfig, privateHeaders, proofFor, same, validToken } from './owned-auth-server'

const actions = new Set(['status','begin_totp','begin_email','resend_setup','confirm','challenge','send_email','verify','disable','regenerate','cancel'])
export async function mfaAction(request: NextRequest) {
  const config = previewConfig()
  if (!config) return disabled()
  const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status, headers: privateHeaders })
  if (request.method !== 'POST' || request.headers.get('origin') !== config.origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail('invalid_request',403)
  let input: Record<string, unknown>
  try {
    const reader=request.body?.getReader()
    if(!reader) return fail('invalid_request')
    let body=''; const decoder=new TextDecoder()
    while(true) { const {value,done}=await reader.read(); if(done) break
      body+=decoder.decode(value,{stream:true}); if(body.length>4096) {await reader.cancel();return fail('invalid_request',413)} }
    input=JSON.parse(body)
    if(!input || typeof input!=='object' || Array.isArray(input)) return fail('invalid_request')
  } catch {return fail('invalid_request')}
  const {action,proof,code,method,password}=input
  if(typeof action!=='string' || !actions.has(action) || typeof proof!=='string' || proof.length>128) return fail('invalid_request')
  const pending=['challenge','send_email','verify'].includes(action)
  const token=request.cookies.get(pending?config.challenge:config.session)?.value
  const expected=pending?request.cookies.get(config.csrf)?.value:token?proofFor(token):undefined
  if(!validToken(token,pending?'ft':'fs') || !expected || !same(proof,expected)) return fail('sign_in_required',403)
  if(method!==undefined && !['totp','email','recovery'].includes(String(method)) ||
      code!==undefined && (typeof code!=='string' || code.length>80) ||
      password!==undefined && password!==null && (typeof password!=='string' || password.length>128)) return fail('invalid_request')
  const responseData: Record<string,unknown> = {ok:true}
  if(action==='cancel') {
    const response=NextResponse.json(responseData,{headers:privateHeaders})
    response.cookies.set(config.setup,'',cookieOptions(config,0));return response
  }
  const result=await callPreview(config,{action,client_bucket:clientBucket(request,config),credential:token,...(!pending?{proof}:{}),
    ...(code!==undefined?{code}:{}),...(method!==undefined?{method}:{}),
    ...(password!==undefined?{password}:{}),
    ...(['confirm','resend_setup'].includes(action)?{enrollment:request.cookies.get(config.setup)?.value||''}:{})},'mfa')
  if(!result) return fail('temporarily_unavailable',503)
  // Explicit public whitelist; opaque credentials are only ever written to cookies.
  for(const key of ['ok','error','secret','qr','recovery_codes','state','challenge','delivery','resend_at']) {
    if(result[key]!==undefined) responseData[key]=result[key]
  }
  if(result.ok===true && ['disable','regenerate'].includes(action)) responseData.needs_sign_in=true
  const response=NextResponse.json(responseData,{headers:privateHeaders})
  if(result.ok!==true) return response
  if(['begin_totp','begin_email','resend_setup','confirm','verify'].includes(action)) {
    const prefix=action.startsWith('begin_')?'ft':'fs'
    if(typeof result.credential!=='string' || !validToken(result.credential,prefix) || typeof result.expires_at!=='string') return fail('temporarily_unavailable',503)
    const seconds=Math.floor((Date.parse(result.expires_at)-Date.now())/1000)
    if(!Number.isFinite(seconds) || seconds<=0 || seconds>(prefix==='ft'?300:604800)) return fail('temporarily_unavailable',503)
    response.cookies.set(prefix==='ft'?config.setup:config.session,result.credential,cookieOptions(config,seconds))
    if(prefix==='fs') {
      response.cookies.set(config.setup,'',cookieOptions(config,0))
      response.cookies.set(config.challenge,'',cookieOptions(config,0))
      responseData.proof=proofFor(result.credential)
      // Construct again so the new session-bound CSRF proof is included, never the credential.
      const withProof=NextResponse.json(responseData,{headers:privateHeaders})
      for(const cookie of response.cookies.getAll()) withProof.cookies.set(cookie)
      return withProof
    }
  }
  if(['disable','regenerate'].includes(action)) {
    for(const name of [config.session,config.setup,config.challenge]) response.cookies.set(name,'',cookieOptions(config,0))
  }
  return response
}
