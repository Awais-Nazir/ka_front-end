'use client'

import { useRef, useState } from 'react'
import {useProductInfo} from '@/lib/product-info'
import {toast} from 'sonner'
import { useDocuments } from '@/lib/documents-context'
import { Button } from '@/components/ui/button'
import { Upload } from 'lucide-react'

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
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Choose a PDF with selectable text.')
      return
    }
    if (info && file.size > info.max_upload_size_mb * 1024 * 1024) {toast.error(`Maximum file size is ${info.max_upload_size_mb} MB`);return}
    setIsUploading(true)
    try {
      await uploadDocument(file.type === 'application/pdf' ? file : new File([file], file.name, { type: 'application/pdf' }))
    } finally {
      setIsUploading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`rounded-2xl border border-dashed px-4 py-6 text-center transition-colors motion-reduce:transition-none sm:px-8 sm:py-8 ${
        isDragActive
          ? 'border-primary bg-primary/5'
          : 'border-muted-foreground/25 bg-card'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleChange}
        className="hidden"
        disabled={isUploading}
      />

      <Upload className="mx-auto mb-3 size-7 text-primary" aria-hidden="true" />

      <h2 className="font-semibold mb-2">Upload a PDF</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Choose a PDF with selectable text or drop it here. {info && `Up to ${info.max_upload_size_mb} MB per file.`}
      </p>

      <div className="flex flex-wrap justify-center gap-2">
      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
      >
        {isUploading ? 'Uploading…' : 'Choose PDF'}
      </Button>

      <Button variant="ghost" disabled={isUploading} onClick={async () => {
        if (isUploading) return
        setIsUploading(true)
        try {
          const response = await fetch('/folio-example.pdf')
          if (!response.ok) throw new Error('Sample is unavailable')
          await uploadDocument(new File([await response.blob()], 'Folio example.pdf', { type: 'application/pdf' }))
        } catch {
          toast.error('Could not load the sample PDF.')
        } finally {
          setIsUploading(false)
        }
      }}>Try the sample PDF</Button>
      </div>
    </div>
  )
}
