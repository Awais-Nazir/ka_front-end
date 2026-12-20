import { API_BASE_URL, PUBLIC_API_BASE_URL, type GetSessionToken } from './api'

export async function readChatStream(
  body: object, onEvent: (event: any) => void, options: { path?: string; getToken?: GetSessionToken } = {},
) {
  const send = (token?: string | null) => fetch(`${options.getToken ? API_BASE_URL : PUBLIC_API_BASE_URL || API_BASE_URL}${options.path || '/chat'}`, {
    method: 'POST', headers: {
      'Content-Type': 'application/json', Accept: 'text/event-stream',
      ...(token ? process.env.NEXT_PUBLIC_AUTH_PROVIDER === 'owned' ? {'X-Folio-CSRF':token} : { Authorization: `Bearer ${token}` } : {}),
    }, body: JSON.stringify(body),
  })
  let response = await send(await options.getToken?.())
  if (options.getToken && response.status === 401) {
    const token = await options.getToken(true)
    if (token) response = await send(token)
  }
  if (!response.ok || !response.body) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `Unable to start answer (${response.status}).`)
  }
  let complete = false
  await readSse(response.body, (event: { type: string; message?: string }) => {
    if (event.type === 'error') throw new Error(event.message)
    if (event.type === 'done') complete = true
    onEvent(event)
  })
  if (!complete) throw new Error('The connection ended before the answer was saved. Reopen this chat before retrying.')
}

export async function readSse<T>(body: ReadableStream<Uint8Array>, onEvent: (event: T) => void) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      let match: RegExpExecArray | null
      while ((match = /\r?\n\r?\n/.exec(buffer))) {
        const frame = buffer.slice(0, match.index)
        buffer = buffer.slice(match.index + match[0].length)
        const data = frame.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n')
        if (!data) continue
        onEvent(JSON.parse(data))
      }
      if (done) break
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
