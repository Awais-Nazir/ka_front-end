import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { channelsDemo } from '@/lib/channels-demo'
import { isWidgetAccent, isWidgetIcon } from '@/lib/widget'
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
  return <WidgetChat id={id} origin={origin} accent={accent} icon={isWidgetIcon(icon) ? icon : 'chat'}
    showDemoQuestions={id === channelsDemo?.widgetId && origin === channelsDemo.origin} />
}
