(() => {
  const script = document.currentScript
  const id = script?.dataset.folioBot
  if (!id || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) return
  const frameUrl = new URL('/embed/' + id, script.src)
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
    outline.setAttribute('d', 'M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.55-3.1A8.5 8.5 0 1 1 20.5 11.5Z')
    const lines = document.createElementNS(svgNamespace, 'path')
    lines.setAttribute('d', 'M8.5 10h7M8.5 13.5H13')
    icon.append(outline, lines)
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
      height: `min(640px, calc(100vh - ${verticalInset}))`, border: '1px solid #d9dbd3',
      borderRadius: '20px', background: '#faf9f6', boxShadow: '0 18px 55px #191e3140',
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
