 'use client'
import {useState} from 'react'
import {readChatStream} from '@/lib/chat-stream'
import {useProductInfo} from '@/lib/product-info'
import {ChatMessage} from '@/components/chat/message'
import type {Citation} from '@/lib/chat-context'
import {Button} from '@/components/ui/button'
import { MAX_QUESTION_LENGTH } from '@/lib/usage'

export function WorkspaceExample() {
 const info=useProductInfo()
 const [question,setQuestion]=useState('What changed between the January and April travel policies?')
 const [answer,setAnswer]=useState('')
 const [citations,setCitations]=useState<Citation[]>([])
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 async function ask(){
  if(busy || !question.trim()) return
  setBusy(true);setError('');setAnswer('');setCitations([])
  try {await readChatStream({message:question},event=>{
   if(event.type==='token')setAnswer(text=>text+event.content)
   if(event.type==='sources')setCitations(event.citations)
  },{path:'/demo'})}catch(e){setError(e instanceof Error?e.message:'Please try again.')}finally{setBusy(false)}
 }
 return <section id="live-example" className="rounded-xl border bg-card p-5 sm:p-7 shadow-sm min-w-0">
  <p className="text-xs uppercase tracking-widest text-primary mb-3">Try a real question · No account needed</p>
  <h2 className="text-2xl mb-2">Two policies. What changed?</h2>
  <p className="text-sm text-muted-foreground mb-4">Compare fictional January and April policies. Inspect the complete sources, then ask your own question. Answers are generated live.</p>
  <div className="grid gap-2 mb-4">{info?.sample_documents.map(doc=><details key={doc.name} className="rounded border p-3 text-sm"><summary className="cursor-pointer font-medium">{doc.name}</summary><p className="mt-3 whitespace-pre-wrap">{doc.text}</p></details>)}</div>
  <form onSubmit={e=>{e.preventDefault();void ask()}} className="space-y-3">
   <label htmlFor="sample-question" className="block text-sm font-medium">Your question</label>
   <textarea id="sample-question" value={question} onChange={e=>setQuestion(Array.from(e.target.value).slice(0, MAX_QUESTION_LENGTH).join(''))} rows={3} className="w-full rounded border bg-background p-3 text-sm" disabled={busy}/>
   <Button disabled={busy || !question.trim()} type="submit">{busy?'Reading the policies…':'Compare the policies'}</Button>
   <p className="text-xs text-muted-foreground">{info?.demo_questions_per_hour ?? 10} sample questions per hour. Your question is sent to the configured AI provider; do not include personal information.</p>
  </form>
  {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
  {answer && <div className="mt-5 max-h-[32rem] overflow-y-auto"><ChatMessage message={{id:'demo',role:'assistant',content:answer,citations,created_at:0}}/></div>}
 </section>
}
