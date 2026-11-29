(() => {
  const glyphs = {
    chat: 'M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.55-3.1A8.5 8.5 0 1 1 20.5 11.5ZM8.5 10h7m-7 3.5H13',
    messages: 'M13 14H5l-3 3V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2ZM8 18h11l3 3V10a2 2 0 0 0-2-2h-1',
    help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM9.1 9a3 3 0 1 1 5.8 1c-.6 1.1-2.9 1.8-2.9 3.5M12 17h.01',
    headset: 'M3 14v-2a9 9 0 0 1 18 0v2m-18 0a2 2 0 0 1 2-2h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2v-2Zm18 0a2 2 0 0 0-2-2h-1a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2v-2Zm-2 4v1a2 2 0 0 1-2 2h-5',
  }
  const script = document.currentScript
  const id = script?.dataset.folioBot
  if (!id || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) return
  const frameUrl = new URL('/embed/' + id, script.src)
  frameUrl.searchParams.set('site', window.location.origin)
  if (window.top !== window || document.querySelector('[data-folio-chat]')) return

  function install() {
    if (document.querySelector('[data-folio-chat]')) return
    const container = document.createElement('div')
    container.dataset.folioChat = ''
    Object.assign(container.style, {
      position: 'fixed', inset: 'auto max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) auto',
      zIndex: '2147483000', pointerEvents: 'none', lineHeight: '0',
    })
    const root = container.attachShadow({ mode: 'open' })
    const launcher = document.createElement('button')
    launcher.type = 'button'
    launcher.hidden = true
    launcher.setAttribute('aria-label', 'Open chat')
    launcher.setAttribute('aria-expanded', 'false')
    launcher.setAttribute('aria-controls', 'folio-chat-panel')
    launcher.title = 'Open chat'
    Object.assign(launcher.style, {
      width: '56px', height: '56px', padding: '0', borderRadius: '50%', border: '1px solid #ffffff40',
      cursor: 'pointer', color: '#fff', backgroundColor: '#314dd5', font: '400 30px/1 system-ui',
      boxShadow: '0 6px 24px #191e3145', pointerEvents: 'auto', outlineOffset: '3px', verticalAlign: 'top',
    })
    const svgNamespace = 'http://www.w3.org/2000/svg'
    const icon = document.createElementNS(svgNamespace, 'svg')
    icon.setAttribute('viewBox', '0 0 24 24')
    icon.setAttribute('width', '25')
    icon.setAttribute('height', '25')
    icon.setAttribute('fill', 'none')
    icon.setAttribute('stroke', 'currentColor')
    icon.setAttribute('stroke-width', '1.8')
    icon.setAttribute('stroke-linecap', 'round')
    icon.setAttribute('stroke-linejoin', 'round')
    icon.setAttribute('aria-hidden', 'true')
    icon.style.verticalAlign = 'middle'
    const outline = document.createElementNS(svgNamespace, 'path')
    outline.setAttribute('d', glyphs.chat)
    icon.append(outline)
    const closeIcon = document.createElement('span')
    closeIcon.textContent = '×'
    closeIcon.hidden = true
    closeIcon.setAttribute('aria-hidden', 'true')
    closeIcon.style.verticalAlign = 'middle'
    launcher.append(icon, closeIcon)

    const frame = document.createElement('iframe')
    frame.id = 'folio-chat-panel'
    frame.title = 'Folio chat'
    frame.hidden = true
    frame.referrerPolicy = 'no-referrer'
    frame.sandbox.add('allow-scripts', 'allow-same-origin', 'allow-forms', 'allow-popups', 'allow-popups-to-escape-sandbox')
    const horizontalInset = 'max(16px, env(safe-area-inset-left)) - max(16px, env(safe-area-inset-right))'
    const verticalInset = '68px - max(16px, env(safe-area-inset-top)) - max(16px, env(safe-area-inset-bottom))'
    Object.assign(frame.style, {
      position: 'absolute', right: '0', bottom: '68px', width: `min(420px, calc(100vw - ${horizontalInset}))`,
      height: `min(640px, calc(100vh - ${verticalInset}))`, border: '1px solid #8b8c9455',
      borderRadius: '20px', background: 'Canvas', colorScheme: 'light dark', boxShadow: '0 18px 55px #191e3140',
      pointerEvents: 'auto', boxSizing: 'border-box',
    })
    if (CSS.supports('height', '100dvh')) frame.style.height = `min(640px, calc(100dvh - ${verticalInset}))`

    function send(type) {
      frame.contentWindow?.postMessage({ channel: 'folio-widget', type }, frameUrl.origin)
    }

    function toggle(open) {
      frame.hidden = !open
      const label = open ? 'Close chat' : 'Open chat'
      launcher.setAttribute('aria-expanded', String(open))
      launcher.setAttribute('aria-label', label)
      launcher.title = label
      icon.style.display = open ? 'none' : 'inline-block'
      closeIcon.hidden = !open
      if (open) {
        frame.focus()
        send('open')
      } else {
        launcher.focus()
      }
    }

    window.addEventListener('message', (event) => {
      if (event.origin !== frameUrl.origin || event.source !== frame.contentWindow || event.data?.channel !== 'folio-widget') return
      if (event.data.type === 'loaded') send('probe')
      if (event.data.type === 'ready' && /^#[\da-f]{6}$/i.test(event.data.color)) {
        launcher.style.backgroundColor = event.data.color
        launcher.style.color = event.data.ink === '#000000' ? '#000000' : '#ffffff'
        const glyph = event.data.icon
        outline.setAttribute('d', typeof glyph === 'string' && Object.hasOwn(glyphs, glyph) ? glyphs[glyph] : glyphs.chat)
        launcher.hidden = false
      }
      if (event.data.type === 'close' && !frame.hidden) toggle(false)
    })
    launcher.addEventListener('click', () => toggle(frame.hidden))
    launcher.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !frame.hidden) toggle(false)
    })
    frame.src = frameUrl.href
    root.append(frame, launcher)
    document.body.append(container)
  }

  if (document.body) install()
  else document.addEventListener('DOMContentLoaded', install, { once: true })
})()
