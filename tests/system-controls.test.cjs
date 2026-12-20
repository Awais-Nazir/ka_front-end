const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const React = require('react')
const {renderToStaticMarkup} = require('react-dom/server')
const source = fs.readFileSync('components/ui/system.tsx', 'utf8')
const {outputText} = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}})
const components = {}
test.before(async()=>{
  // Load the same real ESM icons as Next; Phosphor's CJS entry is not valid under Node 24.
  const icons={}
  for (const [,name] of source.matchAll(/from '(@phosphor-icons\/react[^']+)'/g)) icons[name]=await import(name)
  vm.runInNewContext(outputText, {exports:components,require:name=>name.endsWith('.css')?{}:icons[name]||require(name)})
})
const render = node => renderToStaticMarkup(node)
const h = React.createElement

test('ordinary design-system actions cannot accidentally submit their surrounding form',()=>{
  const html=render(h(components.Button,null,'Open details'))
  assert.match(html,/type="button"/)
  assert.doesNotMatch(html,/type="submit"/)
  assert.match(render(h(components.Button,{type:'submit'},'Save')),/type="submit"/)
})
test('loading actions are disabled and expose their busy state while retaining a label',()=>{
  const html=render(h(components.Button,{loading:true},'Saving changes'))
  assert.match(html,/disabled=""/)
  assert.match(html,/aria-busy="true"/)
  assert.match(html,/Saving changes/)
  assert.match(html,/aria-hidden="true"/)
})
test('field errors associate label, help and errors without dropping existing descriptions',()=>{
  const html=render(h(components.Field,{id:'email',label:'Email',description:'Business address',error:'Enter an email'},h(components.Input,{'aria-describedby':'external-help'})))
  assert.match(html,/for="email"/)
  assert.match(html,/id="email"/)
  assert.match(html,/aria-describedby="external-help email-help email-error"/)
  assert.match(html,/aria-invalid="true"/)
  assert.match(html,/id="email-error"[^>]*role="alert"/)
})
test('select exposes its actual trigger as the labelled invalid control',()=>{
  const html=render(h(components.Select,{id:'kind',label:'Source type','aria-invalid':true,'aria-describedby':'kind-error',options:[{value:'pdf',label:'PDF'}]}))
  assert.match(html,/role="combobox"/)
  assert.match(html,/aria-label="Source type"/)
  assert.match(html,/aria-invalid="true"/)
  assert.match(html,/aria-describedby="kind-error"/)
})
test('tables have a semantic caption and a named keyboard-reachable overflow region',()=>{
  const html=render(h(components.Table,{label:'Sources'},h('tbody',null,h('tr',null,h('td',null,'A source')))))
  assert.match(html,/role="region" aria-label="Sources" tabIndex="0"/i)
  assert.match(html,/<caption[^>]*>Sources<\/caption>/)
  assert.match(html,/<table/)
})
test('new token palette keeps reading and semantic text at AA contrast',()=>{
  const css=fs.readFileSync('app/styles/tokens.css','utf8')
  const tokens=Object.fromEntries([...css.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6});/gi)].map(m=>[m[1],m[2]]))
  const luminance=hex=>{const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb.reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
  const contrast=(a,b)=>{const [x,y]=[luminance(tokens[a]),luminance(tokens[b])].sort((x,y)=>x-y);return (y+.05)/(x+.05)}
  for(const fg of ['--foreground','--text-secondary','--text-placeholder']) for(const bg of ['--background','--surface','--surface-muted']) assert.ok(contrast(fg,bg)>=4.5,`${fg} on ${bg}`)
  for(const [fg,bg] of [['--accent-foreground','--accent'],['--success','--success-muted'],['--warning','--warning-muted'],['--danger','--danger-muted']]) assert.ok(contrast(fg,bg)>=4.5,`${fg} on ${bg}`)
  for(const bg of ['--background','--surface','--surface-muted']) assert.ok(contrast('--border-control',bg)>=3,`control boundary on ${bg}`)
})

test('back navigation uses an explicit parent link or a non-submit local callback',()=>{
  const link=render(h(components.BackButton,{href:'/dashboard/knowledge',label:'Back to knowledge'}))
  assert.match(link,/href="\/dashboard\/knowledge"/)
  assert.doesNotMatch(link,/<button/)
  const local=render(h(components.BackButton,{onClick:()=>{},label:'Back to inbox'}))
  assert.match(local,/<button/)
  assert.match(local,/type="button"/)
  assert.match(local,/aria-label="Back to inbox"/)
})
test('shared page headers keep one task heading and name an optional back action',()=>{
  const html=render(h(components.PageHeader,{title:'Inquiries',back:{href:'/dashboard',label:'Back to overview'},action:h(components.Button,null,'Export')}))
  assert.equal((html.match(/<h1/g)||[]).length,1)
  assert.match(html,/aria-label="Back to overview"/)
  assert.match(html,/>Export<\/button>/)
  const specimen=render(h(components.PageHeader,{title:'Knowledge',headingLevel:'h2'}))
  assert.match(specimen,/<h2/)
  assert.doesNotMatch(specimen,/<h1/)
})
test('filter bars label the search and expose clearing only when a filter is active',()=>{
  const defaults={search:{id:'filter-search',label:'Search sources',value:'',onChange:()=>{}},filters:[{id:'filter-type',label:'Type',value:'all',onChange:()=>{},options:[{value:'all',label:'All types'},{value:'pdf',label:'PDF'}]}],onClear:()=>{}}
  const idle=render(h(components.FilterBar,defaults))
  assert.match(idle,/for="filter-search"/)
  assert.match(idle,/id="filter-type"/)
  assert.doesNotMatch(idle,/Clear filters/)
  const active=render(h(components.FilterBar,{...defaults,search:{...defaults.search,value:'course'},resultLabel:'1 of 3 sources'}))
  assert.match(active,/Clear filters/)
  assert.match(active,/1 active filter/)
  assert.match(active,/role="status" aria-live="polite"/)
})


test('navigation links distinguish internal and external destinations and block disabled navigation',()=>{
  const internal=render(h(components.NavigationButton,{href:'/dashboard'},'Workspace'))
  assert.match(internal,/href="\/dashboard"/)
  assert.doesNotMatch(internal,/target="_blank"/)
  assert.match(internal,/<svg[^>]*aria-hidden="true"/)
  const external=render(h(components.NavigationButton,{href:'https://example.com',external:true},'Help'))
  assert.match(external,/target="_blank"/)
  assert.match(external,/rel="noopener noreferrer"/)
  assert.match(external,/opens in a new tab/)
  const disabled=render(h(components.NavigationButton,{href:'/dashboard',disabled:true},'Workspace'))
  assert.doesNotMatch(disabled,/<a\b|href=/)
  assert.match(disabled,/disabled=""/)
})


test('compact mobile filters expose a named disclosure controlling the advanced fields',()=>{
 const html=render(h(components.FilterBar,{compactOnMobile:true,search:{label:'Search',value:'',onChange(){}},filters:[{id:'status',label:'Status',value:'all',options:[{value:'all',label:'All'}],onChange(){}}]}))
 assert.match(html,/aria-expanded="false"/)
 const controls=html.match(/aria-controls="([^"]+-advanced)"/)
 assert.ok(controls)
 assert.ok(html.includes('id="'+controls[1]+'"'))
 assert.match(html,/>Filters</)
})
