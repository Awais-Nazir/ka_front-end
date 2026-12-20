import 'server-only'
import {randomBytes} from 'node:crypto'
import {NextRequest,NextResponse} from 'next/server'
import {clientBucket,callPreview,cookieOptions,disabled,previewConfig,privateHeaders,proofFor,same,validToken} from './owned-auth-server'

const actions=new Set(['signup_start','email_start','reset_start','verify','resend','signup_finish','password_login','password_reset','password_change','email_change_start','email_change_confirm','logout','logout_all','delete','google_unlink'])
const privateActions=new Set(['password_change','email_change_start','email_change_confirm','logout','logout_all','delete','google_unlink'])
export async function session(request:NextRequest){
  const config=previewConfig();if(!config?.product)return disabled()
  const token=request.cookies.get(config.session)?.value
  const anon=request.cookies.get(config.csrf)?.value||randomBytes(32).toString('base64url')
  const result=validToken(token,'fs')?await callPreview(config,{action:'session',credential:token,time_zone:request.headers.get('x-folio-time-zone')||''},'account'):{ok:true,user:null}
  if(!result)return NextResponse.json({error:'temporarily_unavailable'},{status:503,headers:privateHeaders})
  const response=NextResponse.json({ok:true,user:result.user,password_set:result.password_set,google:result.google,proof:result.user?proofFor(token!):anon,googleProof:anon},{headers:privateHeaders})
  response.cookies.set(config.csrf,anon,cookieOptions(config,3600))
  return response
}
export async function accountAction(request:NextRequest){
  const config=previewConfig();if(!config?.product)return disabled()
  const fail=(error:string,status=400)=>NextResponse.json({ok:false,error},{status,headers:privateHeaders})
  if(request.method!=='POST'||request.headers.get('origin')!==config.origin||request.headers.get('content-type')?.split(';')[0]!=='application/json')return fail('invalid_request',403)
  let input:Record<string,unknown>
  try{
    const reader=request.body?.getReader();if(!reader)return fail('invalid_request')
    let raw='';const decoder=new TextDecoder()
    while(true){const{value,done}=await reader.read();if(done)break;raw+=decoder.decode(value,{stream:true});if(raw.length>4096){await reader.cancel();return fail('invalid_request',413)}}
    input=JSON.parse(raw);if(!input||Array.isArray(input)||typeof input!=='object')return fail('invalid_request')
  }catch{return fail('invalid_request')}
  const action=input.action
  if(typeof action!=='string'||!actions.has(action)||typeof input.proof!=='string')return fail('invalid_request')
  const token=request.cookies.get(config.session)?.value
  const expected=privateActions.has(action)?validToken(token,'fs')?proofFor(token!):'':request.cookies.get(config.csrf)?.value||''
  if(!expected||!same(input.proof,expected))return fail('sign_in_required',403)
  const body:Record<string,unknown>={action,client_bucket:clientBucket(request,config),credential:privateActions.has(action)?token:'',proof:input.proof,transaction:request.cookies.get(config.transaction)?.value||''}
  // No browser credential, destination URL or header is accepted from JSON.
  for(const key of ['email','full_name','password','current_password','defer_password','code','purpose','subject'])if(input[key]!==undefined)body[key]=input[key]
  const result=await callPreview(config,body,'account')
  if(!result)return fail('temporarily_unavailable',503)
  const data:Record<string,unknown>={ok:result.ok,error:result.error,status:result.status}
  const response=NextResponse.json(data,{headers:privateHeaders})
  if(result.ok!==true)return response
  if(typeof result.credential==='string'){
    const full=result.status==='signed_in',pending=result.status==='mfa_required'
    if(!validToken(result.credential,full?'fs':'ft')||typeof result.expires_at!=='string')return fail('temporarily_unavailable',503)
    const seconds=Math.floor((Date.parse(result.expires_at)-Date.now())/1000)
    if(!Number.isFinite(seconds)||seconds<=0||seconds>(full?604800:600))return fail('temporarily_unavailable',503)
    response.cookies.set(full?config.session:pending?config.challenge:config.transaction,result.credential,cookieOptions(config,seconds))
    if(full||pending)response.cookies.set(config.transaction,'',cookieOptions(config,0))
    if(pending)response.cookies.set(config.session,'',cookieOptions(config,0))
  }
  if(result.status==='signed_out')for(const name of [config.session,config.transaction,config.challenge,config.setup,config.pending])response.cookies.set(name,'',cookieOptions(config,0))
  return response
}
