'use client'

import { useRef, useState } from 'react'
import { useProductInfo } from '@/lib/product-info'
import { useDocuments } from '@/lib/documents-context'
import { Button } from '@/components/ui/button'
import { Upload } from 'lucide-react'

export function UploadArea({trigger,compact=false,showSample=true,onUploaded}:{trigger?:(choose:()=>void,busy:boolean)=>React.ReactNode;compact?:boolean;showSample?:boolean;onUploaded?:(id:string)=>void}) {
  const info=useProductInfo()
  const {uploadDocument}=useDocuments()
  const input=useRef<HTMLInputElement>(null)
  const locked=useRef(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function upload(file:File) {
    if(locked.current)return
    if(!/\.(pdf|docx|txt)$/i.test(file.name)){setError('Choose a PDF, Word (.docx), or text file.');return}
    if(info&&file.size>info.max_upload_size_mb*1024*1024){setError(`Choose a file smaller than ${info.max_upload_size_mb} MB.`);return}
    locked.current=true;setBusy(true);setError('')
    try {const doc=await uploadDocument(file,info?.ocr_supported?'auto':false);onUploaded?.(doc.id)}
    catch(cause){setError(cause instanceof Error?cause.message:'Upload failed. Please try again.')}
    finally {locked.current=false;setBusy(false);if(input.current)input.current.value=''}
  }
  async function sample(){
    if(locked.current)return
    setError('')
    try{const response=await fetch('/folio-example.pdf');if(!response.ok)throw new Error('Sample unavailable. Please choose your own file.');await upload(new File([await response.blob()],'Folio example.pdf',{type:'application/pdf'}))}catch(cause){setError(cause instanceof Error?cause.message:'Could not load sample.')}
  }
  return <div className={compact?'library-upload-actions':'library-upload'} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();if(event.dataTransfer.files[0])void upload(event.dataTransfer.files[0])}}>
    <input ref={input} type="file" accept=".pdf,.docx,.txt" aria-label="Choose a file" hidden disabled={busy} onChange={event=>{if(event.target.files?.[0])void upload(event.target.files[0])}}/>
    {trigger?trigger(()=>input.current?.click(),busy):<Button type="button" variant={compact?'default':'outline'} disabled={busy} onClick={()=>input.current?.click()}><Upload size={16} aria-hidden="true"/>{busy?'Uploading…':'Upload file'}</Button>}
    {showSample&&<Button type="button" variant="ghost" disabled={busy} onClick={()=>void sample()}>Try a sample file</Button>}
    {!compact&&<p className="workspace-caption">PDF, Word or text{info?` · up to ${info.max_upload_size_mb} MB`:''}</p>}
    {error&&<p role="alert" className="text-sm text-destructive w-full">{error}</p>}
  </div>
}
