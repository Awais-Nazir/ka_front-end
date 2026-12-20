import { widgetEmbedCode } from './widget'

export const cedarClinicSite = '/demo/cedar-clinic'
export const cedarClinicChat = `${cedarClinicSite}/chat`

const origin = process.env.NEXT_PUBLIC_FOLIO_DEMO_ORIGIN ?? ''
const slug = process.env.NEXT_PUBLIC_FOLIO_DEMO_SLUG ?? ''
export const cedarClinicWidget = process.env.NEXT_PUBLIC_FOLIO_DEMO_WIDGET_ID ?? ''

const validOrigin = /^https:\/\/[a-z0-9.-]+$/i.test(origin) ||
  (process.env.NODE_ENV === 'development' && /^http:\/\/(?:127\.0\.0\.1|localhost):\d{1,5}$/.test(origin))
const validBot = /^[\w-]{43}$/.test(slug) && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(cedarClinicWidget)

export const channelsDemo = validOrigin && validBot
  ? {
      origin,
      slug,
      widgetId: cedarClinicWidget,
      link: `${origin}/c/${slug}`,
      site: `${origin}${cedarClinicSite}`,
      snippet: widgetEmbedCode(`${origin}/folio-widget.js`, cedarClinicWidget),
    }
  : null
