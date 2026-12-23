import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { channelsDemo } from '@/lib/channels-demo'
import { widgetAppearance, isWidgetAccent, isWidgetIcon } from '@/lib/widget'
import { WidgetChat } from './widget-chat'

export const metadata = {
  title: 'Website chat · Folio',
  robots: { index: false, follow: false },
}

export default async function EmbedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const request = await headers()
  const origin = request.get('x-folio-widget-origin')
  const accent = request.get('x-folio-widget-accent')
  const icon = request.get('x-folio-widget-icon')
  if (!origin || !isWidgetAccent(accent)) notFound()
  // The proxy has already checked the parent and publication status. Signal
  // the validated launcher before React loads, without interpolating JS.
  const { fill, ink } = widgetAppearance(accent)
  const glyph = isWidgetIcon(icon) ? icon : 'chat'
  return <>
    <script data-origin={origin} data-color={fill} data-ink={ink} data-icon={glyph}
      dangerouslySetInnerHTML={{ __html: `(() => {
        const { origin, color, ink, icon } = document.currentScript.dataset
        if (parent !== window) parent.postMessage({channel:'folio-widget',type:'launcher',color,ink,icon}, origin)
      })()` }} />
    <WidgetChat id={id} origin={origin} accent={accent} icon={glyph}
    showDemoQuestions={id === channelsDemo?.widgetId && origin === channelsDemo.origin} />
  </>
}
