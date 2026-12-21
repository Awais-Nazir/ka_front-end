const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const ts=require('typescript')
const React=require('react')
const {renderToStaticMarkup}=require('react-dom/server')
const h=React.createElement
let ui,view,shell
const render=node=>renderToStaticMarkup(node)
test.before(async()=>{
 const paths=['components/ui/system.tsx','components/leads/inquiries-view.tsx','components/dashboard/shell.tsx']
 const sources=paths.map(path=>fs.readFileSync(path,'utf8'))
 const icons={}
 for(const source of sources)for(const [,name] of source.matchAll(/from '(@phosphor-icons\/react[^']+)'/g))icons[name]=await import(name)
 function load(source,aliases={}){const exports={};const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}});vm.runInNewContext(outputText,{exports,require:name=>name.endsWith('.css')?{}:aliases[name]||icons[name]||require(name)});return exports}
 ui=load(sources[0]);view=load(sources[1],{'@/components/ui/system':ui})
 shell=load(sources[2],{'@/components/ui/system':ui,'@/lib/auth-context':{},'@/lib/chat-context':{},'@/lib/folio-seo':{folioMarketingUrl:'https://example.com'},'@/components/brand':{FolioMark:()=>h('svg',{'aria-hidden':true})}})
})
const leads=[{id:'a',name:'Ayesha',email:'ayesha@example.com',message:'Evening course',needs_follow_up:true,source_channel:'widget',created_at:'2026-12-13T07:00:00Z',answers:[{id:'q',label:'Course',answer:'Web development'}]},{id:'b',name:'Hamza',phone:'+923001234567',needs_follow_up:false,source_channel:'hosted',created_at:'2026-12-12T07:00:00Z'},{id:'c',name:'Sara',needs_follow_up:true,source_channel:null,created_at:'2026-12-11T07:00:00Z'}]
const props={leads,loading:false,changing:false,exporting:false,error:'',notice:'',query:'',status:'all',channel:'all',selected:null,summary:{leads:3,leads_to_follow_up:2},capture:true,onSummaryRetry(){},onUpdate(){},onRefresh(){},onExport(){},onChange:async()=>true,onDismissNotice(){}}

test('inquiry search retains contact and custom-answer search with combined status/channel filters',()=>{
 assert.equal(view.filterInquiries(leads,' web DEVELOPMENT ','pending','widget').map(l=>l.id).join(','),'a')
 assert.equal(view.filterInquiries(leads,'+92300','handled','hosted').map(l=>l.id).join(','),'b')
 assert.equal(view.filterInquiries(leads,'','pending','unknown').map(l=>l.id).join(','),'c')
 assert.equal(view.filterInquiries(leads,'missing','all','all').length,0)
})
test('loaded inbox has one page heading, labelled filters/table and one primary contact action',()=>{
 const html=render(h(view.InquiriesView,props))
 assert.equal((html.match(/<h1\b/g)||[]).length,1)
 assert.match(html,/aria-label="Inquiry list"/)
 assert.match(html,/for="inquiry-search"/)
 assert.match(html,/mailto:ayesha@example.com/)
 assert.match(html,/Website widget/)
 assert.match(html,/Origin unavailable/)
 assert.equal((html.match(/data-variant="primary"/g)||[]).length,1)
 assert.doesNotMatch(html,/WhatsApp|Live agent|Bulk delete/)
})
test('loading, failed load, initial empty and filtered empty stay distinct',()=>{
 const loading=render(h(view.InquiriesView,{...props,leads:[],loading:true}))
 assert.match(loading,/aria-label="Loading inquiries"/);assert.doesNotMatch(loading,/No inquiries yet/)
 const failed=render(h(view.InquiriesView,{...props,leads:[],error:'Request failed'}))
 assert.match(failed,/role="alert"/);assert.match(failed,/Inquiries unavailable/);assert.doesNotMatch(failed,/No inquiries yet/)
 const empty=render(h(view.InquiriesView,{...props,leads:[]}))
 assert.match(empty,/No inquiries yet/);assert.match(empty,/Configure capture form/)
 const filtered=render(h(view.InquiriesView,{...props,query:'not found'}))
 assert.match(filtered,/No matching inquiries/);assert.equal((filtered.match(/>Clear filters</g)||[]).length,1)
})
test('phone-only inquiry has contact handoff and one primary status action, never a fake email action',()=>{
 const html=render(h(view.InquiriesView,{...props,selected:'b'}))
 assert.match(html,/tel:\+923001234567/);assert.match(html,/Reopen inquiry/)
 assert.doesNotMatch(html,/Reply by email|mailto:/)
 assert.equal((html.match(/data-variant="primary"/g)||[]).length,1)
})
test('expired selected record explains recovery instead of silently opening a different visitor',()=>{
 const html=render(h(view.InquiriesView,{...props,selected:'expired-id'}))
 assert.match(html,/Inquiry unavailable/);assert.match(html,/Back to inbox/);assert.doesNotMatch(html,/Reply by email/)
})
test('export and mutation controls cannot duplicate in-flight work',()=>{
 const html=render(h(view.InquiriesView,{...props,changing:true,exporting:true}))
 assert.match(html,/disabled=""[^>]*>[^<]*<svg/)
 assert.equal((html.match(/aria-busy="true"/g)||[]).length,2)
 assert.match(html,/aria-label="More inquiry actions"[^>]*disabled/)
})
test('workspace navigation keeps existing aliases, exact home and distinct nested chatbot sections',()=>{
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/documents','/dashboard/knowledge'),true)
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/leads/settings','/dashboard/leads'),true)
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/chatbot/questions','/dashboard/chatbot'),false)
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/chatbot/questions','/dashboard/chatbot/questions'),true)
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/leads','/dashboard'),false)
 const html=render(h(shell.WorkspaceFrame,{path:'/dashboard/leads',name:'Example account',onSignOut:async()=>{}},h(view.InquiriesView,props)))
 assert.match(html,/href="\/dashboard">Folio/)
 assert.match(html,/aria-current="page">Inquiries/)
 assert.match(html,/href="#workspace-main"/);assert.match(html,/id="workspace-main"/)
 assert.match(html,/aria-label="Account: Example account"/);assert.match(html,/aria-label="Open navigation"/)
 assert.doesNotMatch(html,/Product website|saswares.com\/products/)
 assert.equal((html.match(/<h1\b/g)||[]).length,1)
})

test('WhatsApp inquiries have a dedicated source and support follow-up filters',()=>{
 const request={...leads[0],id:'wa',source_channel:'whatsapp'}
 assert.equal(view.channelLabel(request.source_channel),'WhatsApp')
 assert.equal(view.filterInquiries([...leads,request],'','pending','whatsapp').map(l=>l.id).join(','),'wa')
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/whatsapp','/dashboard/whatsapp'),true)
 assert.equal(shell.isWorkspaceRouteActive('/dashboard/whatsapp','/dashboard/chatbot'),false)
})

test('nested workspace header links both ancestors and exposes the current page once',()=>{
 const html=render(h(shell.WorkspaceFrame,{path:'/dashboard/leads/settings',onSignOut:async()=>{}},null))
 assert.match(html,/href="\/dashboard">Folio/)
 assert.match(html,/href="\/dashboard\/leads">Inquiries/)
 assert.match(html,/<h1 aria-current="page">Form settings<\/h1>/)
 assert.match(html,/class="wa-brand"/)
})
test('inquiry status selection is explicit and export scope remains visible',()=>{
 const html=render(h(view.InquiriesView,{...props,status:'pending'}))
 assert.match(html,/aria-pressed="true"[^>]*>Needs follow-up/)
 assert.match(html,/CSV includes all retained inquiries/)
})

test('loaded status filters remain available when the summary fails',()=>{
 const html=render(h(view.InquiriesView,{...props,summaryError:true,summary:undefined}))
 assert.match(html,/Retry summary/)
 assert.match(html,/Filter by follow-up status/)
 assert.match(html,/Needs follow-up<span[^>]*>2<\/span>/)
})
