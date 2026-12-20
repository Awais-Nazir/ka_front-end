'use client'

import { DocumentStatus } from '@/lib/documents-context'
import { AlertCircle, Clock, CheckCircle, Loader } from 'lucide-react'

interface StatusBadgeProps {
  status: DocumentStatus
  errorMessage?: string
}

export function StatusBadge({ status, errorMessage }: StatusBadgeProps) {
  const statusConfig = {
    PENDING: {
      label: 'Pending',
      icon: Clock,
      tone: 'info',
    },
    PROCESSING: {
      label: 'Processing',
      icon: Loader,
      tone: 'warning',
    },
    READY: {
      label: 'Ready',
      icon: CheckCircle,
      tone: 'success',
    },
    FAILED: {
      label: 'Failed',
      icon: AlertCircle,
      tone: 'error',
    },
  }

  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <div className="flex items-center gap-2">
      <div className="folio-status text-sm" data-tone={config.tone}>
        <Icon aria-hidden="true" className={`size-4 ${status === 'PROCESSING' ? 'motion-safe:animate-spin' : ''}`} />
        <span>{config.label}</span>
      </div>
      {errorMessage && (
        <span className="text-xs text-destructive" title={errorMessage}>
          {errorMessage.slice(0, 30)}...
        </span>
      )}
    </div>
  )
}
