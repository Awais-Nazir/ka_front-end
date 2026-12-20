import { widgetIcons, type WidgetIcon } from '@/lib/widget'

export function WidgetGlyph({ icon = 'chat', size = 24 }: { icon?: WidgetIcon; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={widgetIcons[icon].path} />
  </svg>
}
