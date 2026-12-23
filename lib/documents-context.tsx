'use client'
import axios from 'axios'

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { handleApiError } from './api'
import { useApiClient } from './auth-context'
import { notifyUsageChanged } from './usage'
import { toast } from 'sonner'

export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED'

export interface Document {
  id: string
  filename: string
  original_name: string
  mime_type: string
  file_size: number
  status: DocumentStatus
  error_message: string | null
  source_url?: string | null
  ocr_requested?: boolean
  category?: string | null
  source_kind?: string
  question?: string | null
  answer?: string | null
  page_count?: number | null
  chunk_count: number
  created_at: string
  updated_at: string
}

export interface DocumentsContextType {
  documents: Document[]
  isLoading: boolean
  error: string
  fetchDocuments: () => Promise<void>
  uploadDocument: (file: File, ocr?: boolean | 'auto') => Promise<Document>
  deleteDocument: (id: string) => Promise<void>
}

const DocumentsContext = createContext<DocumentsContextType | undefined>(undefined)

export function DocumentsProvider({ children }: { children: ReactNode }) {
  const api = useApiClient()
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true)
    try {
      const items: Document[] = []
      let page = 1
      while (true) {
        const {data} = await api.get('/documents', {params:{page, page_size:100}, timeout: 15000})
        items.push(...data.items)
        if (!data.has_next || !data.items.length) break
        page++
      }
      setDocuments(items)
      setError('')
    } catch {
      setError('Couldn’t load your documents.')
    } finally {
      setIsLoading(false)
    }
  }, [api])

  const uploadDocument = useCallback(async (file: File, ocr: boolean | 'auto' = false) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('ocr', String(ocr === true))

      const send = async () => {
        if(process.env.NEXT_PUBLIC_AUTH_PROVIDER === 'owned') {
          const {data}=await api.post('/documents/upload-permission',{name:file.name,size:file.size,ocr:formData.get('ocr')==='true'})
          return axios.post((process.env.NEXT_PUBLIC_API_URL?.trim()||'http://localhost:8000/api/v1').replace(/\/+$/,'')+'/documents/upload-authorized',formData,{headers:{Authorization:'FolioUpload '+data.upload_permission}})
        }
        return api.post('/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      }

      let response
      try {response = await send()} catch (cause) {
        if (ocr !== 'auto' || !/scanned PDFs are unsupported/i.test(handleApiError(cause).message)) throw cause
        formData.set('ocr','true')
        response = await send()
      }
      const newDocument: Document = response.data
      setDocuments((prev) => [newDocument, ...prev])
      notifyUsageChanged()
      toast.success(`${file.name} uploaded successfully`)
      return newDocument
    } catch (error) {
      const apiError = handleApiError(error)
      console.error('[v0] Failed to upload document:', apiError)
      toast.error(apiError.message || 'Failed to upload document')
      throw new Error(apiError.message || 'Failed to upload document')
    }
  }, [api])

  const deleteDocument = useCallback(async (id: string) => {
    try {
      await api.delete(`/documents/${id}`)

      setDocuments((prev) => prev.filter((doc) => doc.id !== id))
      notifyUsageChanged()
      toast.success('Document deleted')
    } catch (error) {
      const apiError = handleApiError(error)
      console.error('[v0] Failed to delete document:', apiError)
      toast.error(apiError.message || 'Failed to delete document')
    }
  }, [api])

  return (
    <DocumentsContext.Provider
      value={{
        documents,
        isLoading,
        error,
        fetchDocuments,
        uploadDocument,
        deleteDocument,
      }}
    >
      {children}
    </DocumentsContext.Provider>
  )
}

export function useDocuments() {
  const context = useContext(DocumentsContext)
  if (!context) {
    throw new Error('useDocuments must be used within DocumentsProvider')
  }
  return context
}
