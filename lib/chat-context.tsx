'use client'

import React, { createContext, useContext, useState, useRef, useCallback, ReactNode } from 'react'
import { handleApiError } from './api'
import { useApiClient, useAuth } from './auth-context'
import { toast } from 'sonner'
import { readChatStream } from './chat-stream'
import { notifyUsageChanged } from './usage'

export interface Citation {
  chunk_id: string
  document_name: string
  page_number: number | null
  content_preview: string
}

export interface Message {
  id: string
  role: string
  content: string
  citations: Citation[] | null
  created_at: number
}

export interface ChatSession {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export interface ChatContextType {
  documentIds: string[]
  setDocumentIds: (ids: string[]) => void
  sessions: ChatSession[]
  messages: Message[]
  currentSessionId: string | null
  isLoading: boolean
  isMessageLoading: boolean
  fetchSessions: () => Promise<ChatSession[]>
  draftVersion: number
  startDraft: () => void
  renameSession: (id: string, title: string) => Promise<void>
  deleteSession: (id: string) => Promise<void>

  selectSession: (id: string) => Promise<void>
  fetchMessages: (sessionId: string) => Promise<void>
  sendMessage: (sessionId: string | null, content: string, documentIds?: string[]) => Promise<void>
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({ children }: { children: ReactNode }) {
  const api = useApiClient()
  const { getToken } = useAuth()
  const [documentIds, setDocumentIds] = useState<string[]>([])
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isMessageLoading, setIsMessageLoading] = useState(false)

  const [draftVersion, setDraftVersion] = useState(0)
  const messageRequest = useRef(0)
  const selectedId = useRef<string | null>(null)
  const streamedSession = useRef<string | null>(null)
  const sending = useRef<number | null>(null)

  const fetchSessions = useCallback(async () => {
    setIsLoading(true)
    try {
      const items: ChatSession[] = []
      let page = 1
      while (true) {
        const { data } = await api.get('/chat/sessions', { params: { page, page_size: 100 } })
        items.push(...data.items)
        const hasMore = data.has_next ?? items.length < data.total
        if (!hasMore || !data.items.length) break
        page += 1
      }
      setSessions(items)
      return items
    } catch (error) {
      const apiError = handleApiError(error)
      console.error('[v0] Failed to fetch sessions:', apiError)
      toast.error('Failed to load chat sessions')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [api])

  const startDraft = useCallback(() => {
    messageRequest.current++
    selectedId.current = null
    streamedSession.current = null
    setCurrentSessionId(null)
    setMessages([])
    setDocumentIds([])
    setIsMessageLoading(false)
    setDraftVersion(version => version + 1)
  }, [])

  const selectSession = useCallback(async (id: string) => {
    if (id === currentSessionId) return
    messageRequest.current++
    selectedId.current = id
    streamedSession.current = null
    setMessages([])
    setDocumentIds([])
    setCurrentSessionId(id)
  }, [currentSessionId])

  async function renameSession(id: string, title: string) {
    const { data } = await api.patch<ChatSession>(`/chat/sessions/${id}`, { title })
    setSessions(items => items.map(item => item.id === id ? data : item))
  }

  async function deleteSession(id: string) {
    await api.delete(`/chat/sessions/${id}`)
    setSessions(items => items.filter(item => item.id !== id))
    if (selectedId.current === id) startDraft()
  }

  const fetchMessages = useCallback(async (sessionId: string) => {
    if (selectedId.current !== sessionId || streamedSession.current === sessionId) return
    const request = ++messageRequest.current
    setIsMessageLoading(true)
    try {
      const response = await api.get(`/chat/sessions/${sessionId}`)
      if (request === messageRequest.current) setMessages(response.data.messages || [])
    } catch (error) {
      const apiError = handleApiError(error)
      console.error('[v0] Failed to fetch messages:', apiError)
      if (request === messageRequest.current) toast.error('Failed to load messages')
    } finally {
      if (request === messageRequest.current) setIsMessageLoading(false)
    }
  }, [api])

  const sendMessage = useCallback(
    async (sessionId: string | null, content: string, documentIds?: string[]) => {
      const request = messageRequest.current
      if (sending.current === request) throw new Error('An answer is already being prepared.')
      sending.current = request
      setIsMessageLoading(true)
      try {
        // Optimistically add user message
        const userMessage: Message = {
          id: Date.now().toString(),
          role: 'user',
          content,
          citations: null,
          created_at: Date.now() / 1000,
        }
        setMessages((prev) => [...prev, userMessage])

        const assistantId = crypto.randomUUID()
        let receivedSessionId = sessionId
        setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '', citations: null, created_at: Date.now() / 1000 }])
        await readChatStream({ message: content, session_id: sessionId, document_ids: documentIds?.length ? documentIds : null }, event => {
          if (event.type === 'session') receivedSessionId = event.session_id
          if (request !== messageRequest.current) return
          if (event.type === 'token') setMessages(prev => prev.map(message => message.id === assistantId ? { ...message, content: message.content + event.content } : message))
          if (event.type === 'sources') setMessages(prev => prev.map(message => message.id === assistantId ? { ...message, citations: event.citations } : message))
        }, { getToken })
        if (request === messageRequest.current && receivedSessionId) {
          selectedId.current = receivedSessionId
          streamedSession.current = receivedSessionId
          setCurrentSessionId(receivedSessionId)
        }
        await fetchSessions()
      } catch (error) {
        const apiError = handleApiError(error)
        console.error('[v0] Failed to send message:', apiError)
        toast.error(apiError.message || 'Failed to send message')
        if (request === messageRequest.current) setMessages(previous => previous.filter(message => message.role !== 'assistant' || message.content.trim()))
        // Remove the optimistic message on error
        // Preserve partial text so a failed stream never silently erases the answer.
        throw error
      } finally {
        if (sending.current === request) sending.current = null
        notifyUsageChanged()
        if (request === messageRequest.current) setIsMessageLoading(false)
      }
    },
    [fetchSessions, getToken]
  )

  return (
    <ChatContext.Provider
      value={{
        documentIds,
        setDocumentIds,
        sessions,
        messages,
        currentSessionId,
        isLoading,
        isMessageLoading,
        fetchSessions,
        draftVersion,
        startDraft,
        renameSession,
        deleteSession,

        selectSession,
        fetchMessages,
        sendMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within ChatProvider')
  }
  return context
}
