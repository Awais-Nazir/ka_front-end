const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try {
 for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:960}})
 let attendance=null, saved=false
 page.setDefaultTimeout(25000)
 page.on('pageerror',e=>console.error(e.message))
 await page.route('**/*',r=>{
 const url=new URL(r.request().url())
 if(url.hostname!=='127.0.0.1')return r.abort()
 if(!url.pathname.startsWith('/api/'))return r.continue()
 const path=url.pathname.replace(/^\/api\/(folio|v1)/,'')
 if(r.request().method()==='PUT'){
 const data=r.request().postDataJSON()
 if(path.endsWith('/attendance'))attendance=data.outcome
 else saved=data.hours===12
 }
 return r.fulfill({json:{
 '/api/auth/session':{user:{email:'morgan@example.com',full_name:'Morgan Reed'},proof:'fixture'},
 '/activation':{status:'not_required'},
 '/bot/appointments':[{id:'1',starts_at:new Date(Date.now()-86400000).toISOString(),name:'Alex Reed',email:'alex@example.com',channel:'whatsapp',topic:'First visit',attendance,recovered:true}],
 '/bot/appointment-settings':{zone:'Asia/Karachi',locale:'en_US',hours:24,missed:'',reminder:'visit'}
 }[path]||{items:[]}})
 })
 await page.goto('http://127.0.0.1:3397/dashboard/appointments')
 await page.getByRole('tab',{name:/Past/}).click()
 await page.locator('select').last().selectOption('missed')
 await page.getByText(/1 no-shows/).waitFor()
 await page.locator('.visit-settings summary').click()
 await page.locator('input[name=hours]').fill('12')
 await page.getByText('Save settings').click()
 await page.getByText('Settings saved.').waitFor()
 assert(saved)
 await page.screenshot({path:'.next/care-'+width+'.png',fullPage:true})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.close()
 console.log(width,'passed')
 }
 } finally {await browser.close()}
})()
