// Run the real Folio UI against isolated Cedar Clinic sample data on loopback.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { folioSrgb } from '../lib/folio-brand.ts'

const previewPort = 3160
const apiPort = 3164
const origin = 'http://127.0.0.1:' + previewPort
const slug = 'cedar-clinic-review'.padEnd(43, 'a')
const widgetId = '52ec7027-fa5f-47c0-b367-ce378f02ed4d'
const profile = {
  display_name: 'Cedar Clinic',
  subtitle: 'Appointments and payments',
  greeting: 'Hi! Ask about our appointment and payment policy.',
  fallback_message: 'The sample policy doesn’t cover that. Try asking about cancellations, deposits, or refunds.',
  hosted_accent: folioSrgb.action,
  icon: 'chat',
  session: 'cedar-clinic-review',
}
const policy = JSON.parse(readFileSync(new URL('../lib/cedar-clinic-policy.json', import.meta.url), 'utf8'))
const [notice, late, clinic, deposit, refund, receipt] = policy.pages.flatMap(page => page.sections)
const widget = '/api/v1/hosted/widget/' + widgetId
const hosted = '/api/v1/hosted'

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(data))
}

function answer(text) {
  const question = String(text ?? '').toLowerCase()
  const passage = [
    [/clinic cancels|clinic reschedules/, clinic],
    [/late/, late],
    [/refund|money back/, refund],
    [/rebook|cancel|notice|reschedul|move/, notice],
    [/receipt/, receipt],
    [/deposit/, deposit],
  ].find(([pattern]) => pattern.test(question))?.[1]
  return { answer: passage?.text ?? profile.fallback_message, answered: !!passage }
}

const fixture = createServer(async (request, response) => {
  response.setHeader('Access-Control-Allow-Origin', origin)
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.setHeader('Cache-Control', 'no-store')
  if (request.method === 'OPTIONS') return response.writeHead(204).end()
  if (request.method === 'GET' && request.url === widget + '/frame') {
    return json(response, 200, { origin, accent: profile.hosted_accent, icon: profile.icon })
  }
  if (request.method === 'GET' && request.url === '/api/v1/product-info') {
    return json(response, 200, { max_upload_size_mb: 10, max_pdf_pages: 10, max_uploads_per_day: 3, max_messages_per_day: 50 })
  }
  const url = request.url ?? ''
  const isWidget = url.startsWith(widget + '/')
  const action = url.slice((isWidget ? widget : hosted).length)
  if (request.method !== 'POST' || !(url.startsWith(hosted + '/') && ['/resolve', '/chat', '/check-in'].includes(action))) {
    return json(response, 404, { error_code: 'HOSTED_UNAVAILABLE' })
  }
  try {
    let data = ''
    for await (const chunk of request) {
      data += chunk
      if (data.length > 8192) return json(response, 413, { message: 'Request is too large.' })
    }
    const payload = JSON.parse(data)
    if (isWidget ? payload.origin !== origin : payload.slug !== slug) {
      return json(response, 404, { error_code: 'HOSTED_UNAVAILABLE' })
    }
    if (action === '/check-in') return response.writeHead(204).end()
    if (action === '/resolve') return json(response, 200, profile)
    return json(response, 200, answer(payload.message))
  } catch {
    return json(response, 400, { message: 'Invalid demo request.' })
  }
})

fixture.listen(apiPort, '127.0.0.1', () => {
  const frontend = spawn(process.execPath, [
    fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url)),
    'dev', '--hostname', '127.0.0.1', '--port', String(previewPort),
  ], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    stdio: 'inherit',
    windowsHide: true,
    env: {
      ...process.env,
      NEXT_PUBLIC_AUTH_PROVIDER: 'legacy',
      NEXT_PUBLIC_API_URL: 'http://127.0.0.1:' + apiPort + '/api/v1',
      NEXT_PUBLIC_FOLIO_DEMO_ORIGIN: origin,
      NEXT_PUBLIC_FOLIO_DEMO_SLUG: slug,
      NEXT_PUBLIC_FOLIO_DEMO_WIDGET_ID: widgetId,
    },
  })
  process.on('SIGINT', () => frontend.kill())
  frontend.on('exit', code => {
    fixture.close()
    process.exitCode = code ?? 0
  })
})
