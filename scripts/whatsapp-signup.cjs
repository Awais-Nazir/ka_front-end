// Run against the owned-auth local production build on port 3299.
// Intercept every remote request, including Meta. Supply Playwright via NODE_PATH.
const { chromium } = require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch()
try{
for(const width of [1440,1024,390]){
const p=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:width>500?.6:1})
let linked=false,enabled=false,attempt=0
p.setDefaultTimeout(7000)
p.on('pageerror',e=>console.log(e.message))
p.on('dialog',d=>d.accept())
await p.route('**/*',r=>{
const url=new URL(r.request().url())
if(url.hostname==='connect.facebook.net')return r.fulfill({contentType:'application/javascript',body:`
window.FB={init(){},login(cb,o){
const app=!!o.extras.featureType
const send=(origin,event)=>window.dispatchEvent(new MessageEvent('message',{origin,data:JSON.stringify({type:'WA_EMBEDDED_SIGNUP',event,data:{waba_id:'123456',phone_number_id:'654321'}})}))
send('https://evilfacebook.com','CANCEL')
if(!window.attempted){window.attempted=true;return cb({})}
if(app) cb({authResponse:{code:'fixture'}})
send('https://www.facebook.com',app?'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING':'FINISH')
if(!app)cb({authResponse:{code:'fixture'}})
}}`})
if(url.hostname!=='127.0.0.1')return r.abort()
if(!url.pathname.startsWith('/api/'))return r.continue()
const path=url.pathname.replace(/^\/api\/(folio|v1)/,'')
const method=r.request().method()
if(path.endsWith('/connect')){
 assert.equal(r.request().headers()['x-folio-csrf'],'fixture')
 const data=r.request().postDataJSON()
 assert.equal(data.coexist,width!==1024)
 if(!data.coexist)assert.equal(data.pin,'123456')
 attempt++; linked=true
}
if(method==='DELETE'){linked=enabled=false;return r.fulfill({json:{unsubscribed:true}})}
if(method==='PUT')enabled=r.request().postDataJSON().enabled
return r.fulfill({json:{'/api/auth/session':{user:{email:'morgan@example.com',full_name:'Morgan Reed'},proof:'fixture'},'/activation':{status:'not_required'},'/bot/whatsapp/start':{nonce:'test'},'/bot/whatsapp':{signup:{appId:'123456',configId:'456789',version:'v27.0'},embedded:linked,coexist:width!==1024,number:linked?'+92 300 1234567':null,configured:linked,linked:enabled,enabled,published:true,capture:true}}[path]||{items:[]}})
})
await p.goto('http://127.0.0.1:3299/dashboard/whatsapp')
const click=name=>p.getByRole('button',{name,exact:true}).click()
await p.getByText('Connect WhatsApp',{exact:true}).waitFor()
await p.waitForTimeout(250)
await p.screenshot({path:'signup'+width+'.png',fullPage:true})
if(width===1024)await click('Cloud API only')
for(let i=0;i<2;i++){
 await click('Connect WhatsApp')
 if(width===1024)await p.locator('input[type=password]').fill('123456')
 await click('Continue with Meta')
 if(!i)await p.getByText(/Sign-in cancelled/).waitFor()
}
await click('Turn on replies')
await p.getByText('Replies on',{exact:true}).waitFor()
assert.equal(attempt,1)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
await click('Pause replies')
await click('Disconnect')
await p.getByText('Connect WhatsApp',{exact:true}).waitFor()
console.log(width,'pass')
await p.close()
}
}finally{await browser.close()}
})()
