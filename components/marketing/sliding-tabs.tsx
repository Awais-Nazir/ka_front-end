'use client'

import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { TabsList } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import './sliding-tabs.css'

export function SlidingTabsList({ className, children, ...props }: ComponentProps<typeof TabsList>) {
  const listRef = useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = useState<{ x: number; y: number; w: number; h: number } | null>(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return

    const sync = () => {
      const active = list.querySelector<HTMLElement>("[data-slot='tabs-trigger'][data-state='active']")
      if (!active) return
      const listRect = list.getBoundingClientRect()
      const activeRect = active.getBoundingClientRect()
      if (!activeRect.width || !activeRect.height) return
      setIndicator({
        x: Math.round((activeRect.left - listRect.left - list.clientLeft) * 10) / 10,
        y: Math.round((activeRect.top - listRect.top - list.clientTop) * 10) / 10,
        w: Math.round(activeRect.width * 10) / 10,
        h: Math.round(activeRect.height * 10) / 10,
      })
    }

    sync()

    const mutationObserver = new MutationObserver(sync)
    mutationObserver.observe(list, { attributes: true, attributeFilter: ['data-state'], subtree: true })

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null
    resizeObserver?.observe(list)
    for (const child of list.querySelectorAll<HTMLElement>("[data-slot='tabs-trigger']")) {
      resizeObserver?.observe(child)
    }

    return () => {
      mutationObserver.disconnect()
      resizeObserver?.disconnect()
    }
  }, [])

  return (
    <TabsList
      ref={listRef}
      data-indicator-ready={indicator ? 'true' : undefined}
      className={cn('folio-sliding-tabs-list', className)}
      {...props}
    >
      {indicator && (
        <span
          aria-hidden="true"
          className="folio-tab-indicator"
          style={{
            width: `${indicator.w}px`,
            height: `${indicator.h}px`,
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          }}
        />
      )}
      {children}
    </TabsList>
  )
}
