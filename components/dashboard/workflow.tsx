'use client'
import { useEffect } from 'react'
import { Button } from '@/components/ui/system'

export function useUnsaved(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    function navigate(e: MouseEvent) {
      const link = e.target instanceof Element ? e.target.closest('a') : null
      if (
        !link ||
        link.target ||
        link.download ||
        e.ctrlKey ||
        e.metaKey ||
        link.href === location.href ||
        link.hash
      )
        return
      if (!window.confirm('Discard your unsaved changes and leave this page?')) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', navigate, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', navigate, true)
    }
  }, [dirty])
}
export function SaveBar({
  busy,
  disabled,
  save,
  discard,
  label = 'Save changes',
}: {
  busy: boolean
  disabled?: boolean
  save?: () => void
  discard: () => void
  label?: string
}) {
  return (
    <div className="work-actions">
      <Button variant="secondary" disabled={busy} onClick={discard}>
        Discard
      </Button>
      <Button type={save ? 'button' : 'submit'} loading={busy} disabled={disabled} onClick={save}>
        {label}
      </Button>
    </div>
  )
}
export function Pagination({
  offset,
  size,
  more,
  go,
  busy = false,
}: {
  offset: number
  size: number
  more: boolean
  go: (offset: number) => void
  busy?: boolean
}) {
  if (!offset && !more) return null
  return (
    <nav aria-label="Pages" className="work-actions">
      <Button
        variant="secondary"
        disabled={busy || !offset}
        onClick={() => go(Math.max(0, offset - size))}
      >
        Previous
      </Button>
      <span>Page {Math.floor(offset / size) + 1}</span>
      <Button variant="secondary" disabled={busy || !more} onClick={() => go(offset + size)}>
        Next
      </Button>
    </nav>
  )
}
