const {test} = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const ts = require('typescript')
const {NextRequest, NextResponse} = require('next/server')
const crypto = require('node:crypto')
const code = ts.transpileModule(fs.readFileSync('lib/owned-auth-server.ts','utf8'), {
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
}).outputText
const planExports={}
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/paid-plan-flow.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:planExports})
const origin = 'https://app.saswares.com'
const gateway = 'a'.repeat(43), csrf = 'b'.repeat(43), pending = 'ft_'+'c'.repeat(43), session = 'fs_'+'d'.repeat(43)
function load(result, overrides={}) {
  const exports = {}, calls = []
  const env={OWNED_AUTH_PREVIEW_ENABLED:'true',OWNED_AUTH_ORIGIN:origin,
    OWNED_AUTH_API_URL:'https://api.saswares.com/api/v1/owned-preview/google',
    OWNED_AUTH_BFF_SECRET:gateway,NODE_ENV:'production',...overrides}
  vm.runInNewContext(code,{exports,Buffer,URL,URLSearchParams,TextDecoder,AbortSignal,
    process:{env},require:name=>name==='./paid-plan-flow'?planExports:name==='server-only'?{}:name==='node:crypto'?crypto:name==='node:net'?require('node:net'):{NextRequest,NextResponse},
    fetch:async(url,options)=>{calls.push({url,options});return Response.json(result)},
  })
  return {api:exports,calls}
}
function req(path,{method='GET',cookie='',proof,requestOrigin=origin}={}) {
  return new NextRequest(origin+path,{method,headers:{cookie,origin:requestOrigin,
    ...(method==='POST'?{'content-type':'application/x-www-form-urlencoded'}:{})},
    ...(method==='POST'?{body:new URLSearchParams({proof:proof||''}).toString()}:{}),
  })
}
test('preview disabled/config mistakes fail closed',async()=>{
  for(const overrides of [{OWNED_AUTH_PREVIEW_ENABLED:'false'},{OWNED_AUTH_BFF_SECRET:''},
    {OWNED_AUTH_ORIGIN:'http://app.saswares.com'}, {OWNED_AUTH_API_URL:'https://attacker.example/other'}]) {
    const {api,calls}=load({},overrides)
    assert.equal((await api.start(req('/api/auth/google/start',{method:'POST'}))).status,404)
    assert.equal(calls.length,0)
  }
})
test('prepare creates a host-only Secure HttpOnly Lax CSRF cookie',async()=>{
  const {api}=load({})
  const response=await api.prepare(req('/api/auth/google/prepare'))
  const cookie=response.headers.get('set-cookie')
  for(const part of ['__Host-folio-preview-csrf=','HttpOnly','Secure','SameSite=lax','Path=/']) assert.ok(cookie.includes(part))
  assert.ok(!cookie.toLowerCase().includes('domain='))
  assert.equal(response.headers.get('cache-control'),'private, no-store')
})
test('start rejects missing/wrong CSRF and cross-site origin before any API call',async()=>{
  for(const options of [{proof:csrf},{proof:'wrong',cookie:'__Host-folio-preview-csrf='+csrf},
    {proof:csrf,cookie:'__Host-folio-preview-csrf='+csrf,requestOrigin:'https://evil.example'}]) {
    const {api,calls}=load({})
    const response=await api.start(req('/api/auth/google/start',{method:'POST',...options}))
    assert.ok(response.headers.get('location').endsWith('result=request_failed'))
    assert.equal(calls.length,0)
  }
})
test('start redirects only to pinned Google auth and keeps browser credential in cookie',async()=>{
  const url='https://accounts.google.com/o/oauth2/v2/auth?redirect_uri='+encodeURIComponent(origin+'/api/auth/google/callback')
  const {api,calls}=load({url,credential:pending})
  const response=await api.start(req('/api/auth/google/start',{method:'POST',proof:csrf,cookie:'__Host-folio-preview-csrf='+csrf}))
  assert.equal(response.headers.get('location'),url)
  assert.ok(response.headers.get('set-cookie').includes(pending))
  assert.equal(calls[0].options.headers['x-folio-auth-gateway'],gateway)
  assert.ok(!response.headers.get('location').includes(pending))
  assert.equal(await response.text(),'')
  for(const unsafe of ['not-a-url','https://evil.example/callback']) {
    const next=load({url:unsafe,credential:pending})
    const denied=await next.api.start(req('/api/auth/google/start',{method:'POST',proof:csrf,cookie:'__Host-folio-preview-csrf='+csrf}))
    assert.ok(denied.headers.get('location').startsWith(origin+'/auth/google-test'))
  }
})
test('callback requires browser binding and rejects duplicate params without exchanging',async()=>{
  for(const path of ['/api/auth/google/callback?state=x&code=y',
    '/api/auth/google/callback?state=x&state=y&code=z']) {
    const {api,calls}=load({})
    const response=await api.callback(req(path,{cookie:path.includes('state=y')?'__Host-folio-preview-google='+pending:''}))
    assert.ok(response.headers.get('location').endsWith('result=request_failed'))
    assert.equal(calls.length,0)
  }
})
test('callback strips code/state from redirect, sets session cookie and clears preauth',async()=>{
  const {api}=load({status:'signed_in',credential:session,expires_at:new Date(Date.now()+600000).toISOString()})
  const response=await api.callback(req('/api/auth/google/callback?state=fixture&code=secret-code',{
    cookie:'__Host-folio-preview-google='+pending,
  }))
  assert.equal(response.headers.get('location'),origin+'/auth/google-test?result=success')
  assert.ok(response.headers.get('set-cookie').includes(session))
  assert.ok(response.headers.get('set-cookie').includes('Max-Age=0'))
  assert.equal(response.headers.get('referrer-policy'),'no-referrer')
  assert.ok(!(await response.text()).includes(session))
})
test('MFA result never sets an application session cookie',async()=>{
  const {api}=load({status:'mfa_required'})
  const response=await api.callback(req('/api/auth/google/callback?state=fixture&code=fixture',{
    cookie:'__Host-folio-preview-google='+pending,
  }))
  assert.ok(response.headers.get('location').endsWith('result=mfa_required'))
  assert.ok(!response.headers.get('set-cookie').includes('__Host-folio-preview-session'))
})
test('logout requires exact Origin and session-bound proof and revokes before clearing',async()=>{
  const {api,calls}=load({status:'signed_out'})
  const proof=api.proofFor(session)
  await api.logout(req('/api/auth/google/logout',{method:'POST',proof:'wrong',cookie:'__Host-folio-preview-session='+session}))
  assert.equal(calls.length,0)
  const response=await api.logout(req('/api/auth/google/logout',{method:'POST',proof,cookie:'__Host-folio-preview-session='+session}))
  assert.equal(calls.length,1)
  assert.equal(JSON.parse(calls[0].options.body).action,'logout')
  assert.ok(response.headers.get('set-cookie').includes('Max-Age=0'))
})
test('HEAD callback does not consume any OAuth flow',async()=>{
  const {api,calls}=load({})
  const response=await api.callback(req('/api/auth/google/callback?state=x&code=y',{method:'HEAD',cookie:'__Host-folio-preview-google='+pending}))
  assert.equal(response.status,405)
  assert.equal(calls.length,0)
})

const mfaCode=ts.transpileModule(fs.readFileSync('lib/owned-mfa-server.ts','utf8'),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
}).outputText
function mfaLoad(result){const base=load(result),exports={};vm.runInNewContext(mfaCode,{exports,URLSearchParams,TextDecoder,
 require:name=>name==='./paid-plan-flow'?planExports:name==='server-only'?{}:name==='./owned-auth-server'?base.api:{NextRequest,NextResponse}});return {...base,mfa:exports.mfaAction}}
function jsonReq(body,cookie,requestOrigin=origin){return new NextRequest(origin+'/api/auth/mfa',{method:'POST',headers:{origin:requestOrigin,'content-type':'application/json',cookie},body:JSON.stringify(body)})}
test('MFA rejects cross-origin or wrong session proof before contacting API',async()=>{
 const h=mfaLoad({ok:true}),cookie='__Host-folio-preview-session='+session
 assert.equal((await h.mfa(jsonReq({action:'begin_totp',proof:'bad'},cookie))).status,403)
 assert.equal((await h.mfa(jsonReq({action:'begin_totp',proof:h.api.proofFor(session)},cookie,'https://evil.example'))).status,403)
 assert.equal(h.calls.length,0)
})
test('enrollment binding is cookie-only; QR/key go to the authenticated owner',async()=>{
 const h=mfaLoad({ok:true,credential:pending,expires_at:new Date(Date.now()+120000).toISOString(),secret:'fixture-key',qr:'data:image/svg+xml;base64,PHN2Zy8+'})
 const response=await h.mfa(jsonReq({action:'begin_totp',proof:h.api.proofFor(session)},'__Host-folio-preview-session='+session))
 const body=await response.json();assert.equal(body.secret,'fixture-key');assert.equal(body.credential,undefined)
 assert.ok(response.headers.get('set-cookie').includes('__Host-folio-preview-setup='+pending))
 assert.ok(response.headers.get('set-cookie').includes('HttpOnly'));assert.ok(h.calls[0].url.endsWith('/owned-preview/mfa'))
})
test('confirmed factor rotates cookie and CSRF proof without exposing session',async()=>{
 const fresh='fs_'+'e'.repeat(43),h=mfaLoad({ok:true,credential:fresh,expires_at:new Date(Date.now()+600000).toISOString(),recovery_codes:['fixture-code']})
 const response=await h.mfa(jsonReq({action:'confirm',method:'totp',code:'123456',proof:h.api.proofFor(session)},'__Host-folio-preview-session='+session+'; __Host-folio-preview-setup='+pending))
 const body=await response.json();assert.equal(body.credential,undefined);assert.equal(body.proof,h.api.proofFor(fresh));assert.ok(!JSON.stringify(body).includes(fresh))
 assert.ok(response.headers.get('set-cookie').includes(fresh));assert.deepEqual(body.recovery_codes,['fixture-code'])
})
test('MFA verify uses preauth cookie and ignores client-supplied credential',async()=>{
 const h=mfaLoad({ok:false,error:'verification_failed'})
 const response=await h.mfa(jsonReq({action:'verify',method:'recovery',code:'fixture',proof:csrf,credential:'attacker'},'__Host-folio-preview-mfa='+pending+'; __Host-folio-preview-csrf='+csrf))
 assert.equal((await response.json()).ok,false);assert.equal(JSON.parse(h.calls[0].options.body).credential,pending);assert.equal(response.headers.get('set-cookie'),null)
})
test('Google MFA callback sets restricted cookie and no authenticated session',async()=>{
 const h=load({status:'mfa_required',credential:pending})
 const response=await h.api.callback(req('/api/auth/google/callback?state=x&code=y',{cookie:'__Host-folio-preview-google='+pending}))
 assert.equal(response.headers.get('location'),origin+'/auth/verify-test');assert.ok(response.headers.get('set-cookie').includes('__Host-folio-preview-mfa='+pending));assert.ok(!response.headers.get('set-cookie').includes(session))
})

const accountCode=ts.transpileModule(fs.readFileSync('lib/owned-account-server.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
function accountLoad(result){const base=load(result,{OWNED_AUTH_ENABLED:'true'}),exports={};vm.runInNewContext(accountCode,{exports,URLSearchParams,TextDecoder,
 require:name=>name==='./paid-plan-flow'?planExports:name==='server-only'?{}:name==='node:crypto'?crypto:name==='node:net'?require('node:net'):name==='./owned-auth-server'?base.api:{NextRequest,NextResponse}});return{...base,account:exports}}
test('main signup keeps transaction credential HttpOnly and out of JSON',async()=>{
 const h=accountLoad({ok:true,status:'code_sent',credential:pending,expires_at:new Date(Date.now()+120000).toISOString()})
 const response=await h.account.accountAction(jsonReq({action:'signup_start',proof:csrf,email:'fixture@example.com',full_name:'Fixture'},'__Host-folio-csrf='+csrf))
 assert.equal(response.status,200);assert.ok(!(await response.text()).includes(pending));assert.ok(response.headers.get('set-cookie').includes('__Host-folio-transaction='+pending))
})
test('main account mutations bind credential to cookie and require session proof',async()=>{
 const h=accountLoad({ok:true,status:'signed_out'}),cookie='__Host-folio-session='+session
 assert.equal((await h.account.accountAction(jsonReq({action:'logout_all',proof:csrf},cookie))).status,403)
 assert.equal(h.calls.length,0)
 const response=await h.account.accountAction(jsonReq({action:'logout_all',proof:h.api.proofFor(session),credential:'attacker'},cookie))
 assert.equal(response.status,200);assert.equal(JSON.parse(h.calls[0].options.body).credential,session)
 assert.ok(response.headers.get('set-cookie').includes('__Host-folio-session=;'))
})
test('main session response whitelists public fields even if upstream includes a credential',async()=>{
 const h=accountLoad({ok:true,user:{email:'fixture@example.com'},credential:session})
 const response=await h.account.session(req('/api/auth/session',{cookie:'__Host-folio-session='+session}))
 const data=await response.json();assert.equal(data.credential,undefined);assert.equal(data.proof,h.api.proofFor(session));assert.ok(!JSON.stringify(data).includes(session))
})
test('main session and signup fail closed when main-mode flag is absent',async()=>{
 const base=load({}),exports={};vm.runInNewContext(accountCode,{exports,require:name=>name==='./paid-plan-flow'?planExports:name==='server-only'?{}:name==='node:crypto'?crypto:name==='node:net'?require('node:net'):name==='./owned-auth-server'?base.api:{NextRequest,NextResponse}})
 assert.equal((await exports.session(req('/api/auth/session'))).status,404)
})

test('owned Google callback preserves only a validated paid-plan intent',async()=>{
 const result={status:'signed_in',credential:session,expires_at:new Date(Date.now()+600000).toISOString()}
 for(const [plan,destination] of [['pro','/dashboard/upgrade?plan=pro'],['https://evil.invalid','/dashboard?result=success']]){
  const h=load(result,{OWNED_AUTH_ENABLED:'true'})
  const response=await h.api.callback(req('/api/auth/google/callback?state=x&code=y',{cookie:'__Host-folio-google='+pending+'; __Host-folio-plan='+plan}))
  assert.equal(response.headers.get('location'),origin+destination)
  assert.ok(response.headers.get('set-cookie').includes('__Host-folio-plan=;'))
 }
})
