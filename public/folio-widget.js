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
      position: 'fixed', inset: 'auto max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) auto',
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
      width: '56px', height: '56px', borderRadius: '50%', border: '1px solid transparent',
      cursor: 'pointer', color: '#fff', backgroundColor: '#314dd5', font: '600 26px system-ui',
      boxShadow: '0 4px 18px #191e3133', pointerEvents: 'auto', outlineOffset: '3px', verticalAlign: 'top',
    })
    const icon = document.createElement('span')
    icon.textContent = '…'
    icon.setAttribute('aria-hidden', 'true')
    Object.assign(icon.style, {
      display: 'inline-block', width: '22px', height: '18px', lineHeight: '9px',
      fontSize: '16px', border: '2px solid', borderRadius: '9px 9px 9px 1px',
      verticalAlign: 'middle',
    })
    const closeIcon = document.createElement('span')
    closeIcon.textContent = '×'
    closeIcon.hidden = true
    closeIcon.setAttribute('aria-hidden', 'true')
    launcher.append(icon, closeIcon)

    const frame = document.createElement('iframe')
    frame.id = 'folio-chat-panel'
    frame.title = 'Folio chat'
    frame.hidden = true
    frame.referrerPolicy = 'no-referrer'
    frame.sandbox.add('allow-scripts', 'allow-same-origin', 'allow-forms', 'allow-popups', 'allow-popups-to-escape-sandbox')
    Object.assign(frame.style, {
      position: 'absolute', right: '0', bottom: '68px', width: 'min(400px, calc(100vw - 24px))',
      height: 'min(610px, calc(100vh - 92px))', border: '1px solid #d9dbd3',
      borderRadius: '17px', background: '#faf9f6', boxShadow: '0 10px 30px #191e3126',
      pointerEvents: 'auto', boxSizing: 'border-box',
    })
    if (CSS.supports('height', '100dvh')) frame.style.height = 'min(610px, calc(100dvh - 92px))'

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
