'use client'

import { useRef, useState } from 'react'
import {useProductInfo} from '@/lib/product-info'
import {toast} from 'sonner'
import { useDocuments } from '@/lib/documents-context'
import { Button } from '@/components/ui/button'
import { Upload } from 'lucide-react'
import { PdfDropzone } from './pdf-dropzone'

export function UploadArea() {
  const info = useProductInfo()
  const { uploadDocument } = useDocuments()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true)
    } else if (e.type === 'dragleave') {
      setIsDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleFile = async (file: File) => {
    if (isUploading) return
    if (!/\.(pdf|docx|txt)$/i.test(file.name)) {
      const extension = file.name.split('.').pop()?.toLowerCase()
      const message = extension === 'doc' ? 'Open this older Word file and save a copy as .docx.'
        : extension === 'gdoc' ? 'In Google Docs, choose File → Download → Microsoft Word (.docx), then upload the copy.'
        : 'Choose a PDF, Word (.docx), or plain text (.txt) file.'
      toast.error(message)
      return
    }
    if (info && file.size > info.max_upload_size_mb * 1024 * 1024) {toast.error(`Maximum file size is ${info.max_upload_size_mb} MB`);return}
    setIsUploading(true)
    try {
      await uploadDocument(file)
    } finally {
      setIsUploading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <PdfDropzone
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      dragging={isDragActive}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={handleChange}
        className="hidden"
        disabled={isUploading}
      />

      <Upload className="mx-auto mb-3 size-7 text-primary" aria-hidden="true" />

      <h2 className="font-semibold mb-2">Upload a document</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Drop a text-based PDF, Word (.docx), or plain text (.txt) file here. {info && `Up to ${info.max_upload_size_mb} MB per file.`}
      </p>

      <p className="mb-4 text-sm text-muted-foreground">Using Google Docs? Choose File → Download → Microsoft Word (.docx), then upload the copy.</p>

      <div className="flex flex-wrap justify-center gap-2">
      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
      >
        {isUploading ? 'Uploading…' : 'Choose document'}
      </Button>

      <Button variant="ghost" disabled={isUploading} onClick={async () => {
        if (isUploading) return
        setIsUploading(true)
        try {
          const response = await fetch('/folio-example.pdf')
          if (!response.ok) throw new Error('Sample is unavailable')
          await uploadDocument(new File([await response.blob()], 'Folio example.pdf', { type: 'application/pdf' }))
        } catch {
          toast.error('Could not load the sample document.')
        } finally {
          setIsUploading(false)
        }
      }}>Try the sample document</Button>
      </div>
    </PdfDropzone>
  )
}
