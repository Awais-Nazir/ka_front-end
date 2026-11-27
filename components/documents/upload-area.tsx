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
      className={`rounded-lg border border-dashed px-4 py-8 sm:p-10 text-center transition-colors ${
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

      <Upload className="w-9 h-9 mx-auto text-primary mb-4" />

      <h3 className="font-semibold mb-2">Upload a document</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Drop a file here or choose one from your device.
      </p>

      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        variant="outline"
      >
        {isUploading ? 'Uploading...' : 'Choose file'}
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
      <p className="text-xs text-muted-foreground mt-4">
        PDF with selectable text. {info && `${info.max_upload_size_mb} MB per file · ${info.max_pdf_pages} pages stored · ${info.max_uploads_per_day} uploads per day.`}
      </p>
    </div>
  )
}
