import { NextResponse, type NextRequest } from 'next/server'
import { API_BASE_URL } from '@/lib/api'
import { isWidgetAccent, isWidgetIcon } from '@/lib/widget'

const privacyHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
}

function unavailable() {
  return new NextResponse('This website chat is unavailable.', {
    status: 404,
    headers: {
      ...privacyHeaders,
      'Content-Security-Policy': "frame-ancestors 'none'",
    },
  })
}

export async function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split('/')[2]
  if (!id || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) return unavailable()

  try {
    const response = await fetch(`${API_BASE_URL}/hosted/widget/${id}/frame`, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) return unavailable()
    const { origin, accent, icon } = await response.json()
    const site = new URL(origin)
    const local = site.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(site.hostname)
    if (site.origin !== origin || (site.protocol !== 'https:' && !local) || !isWidgetAccent(accent)) {
      return unavailable()
    }
    const headers = new Headers(request.headers)
    headers.set('x-folio-widget-origin', site.origin)
    headers.set('x-folio-widget-accent', accent)
    headers.set('x-folio-widget-icon', isWidgetIcon(icon) ? icon : 'chat')
    const frame = NextResponse.next({ request: { headers } })
    for (const [key, value] of Object.entries(privacyHeaders)) frame.headers.set(key, value)
    frame.headers.set('Content-Security-Policy', `frame-ancestors ${site.origin}`)
    return frame
  } catch {
    return unavailable()
  }
}

export const config = { matcher: '/embed/:path*' }
