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
  const clinicDemo = location.pathname === '/demo/cedar-clinic' && frameUrl.origin === location.origin
  let openOnLaunch = clinicDemo && window.top === window && script.dataset.folioOpen === 'true'
  if (window.top !== window) {
    // Only the same-origin Folio demo may show the loader inside a page preview.
    if (!clinicDemo || window.parent !== window.top) return
    try {
      if (window.parent.location.origin !== location.origin) return
    } catch {
      return
    }
  }
  if (document.querySelector('[data-folio-chat]')) return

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
      width: '56px', height: '56px', padding: '0', borderRadius: '50%', border: '1px solid white',
      cursor: 'pointer', font: '400 30px/1 sans-serif',
      outline: '1px solid black', pointerEvents: 'auto', verticalAlign: 'top',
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

    const panel = document.createElement('dialog')
    panel.id = 'folio-chat-panel'
    panel.setAttribute('aria-label', 'Folio chat')
    Object.assign(panel.style, {
      position: 'fixed', margin: '0', padding: '0', maxWidth: 'none', maxHeight: 'none',
      border: '0', boxSizing: 'border-box', overflow: 'hidden', colorScheme: 'light',
      background: 'Canvas', pointerEvents: 'auto',
    })

    const frame = document.createElement('iframe')
    frame.title = 'Folio chat messages'
    frame.referrerPolicy = 'no-referrer'
    frame.sandbox.add('allow-scripts', 'allow-same-origin', 'allow-forms', 'allow-popups', 'allow-popups-to-escape-sandbox')
    const horizontalInset = 'max(16px, env(safe-area-inset-left)) - max(16px, env(safe-area-inset-right))'
    const verticalInset = '68px - max(16px, env(safe-area-inset-top)) - max(16px, env(safe-area-inset-bottom))'
    Object.assign(frame.style, { display: 'block', width: '100%', height: '100%', border: '0' })
    const phone = window.matchMedia('(max-width: 599px)')
    const viewport = window.visualViewport
    let panelEdge = 'CanvasText'
    let fill = 'Canvas'
    let toward = 'black'
    let hovered = false
    let pressed = false
    const isColor = value => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)

    function paintLauncher() {
      launcher.style.backgroundColor = pressed ? `color-mix(in srgb, ${fill} 70%, ${toward})`
        : hovered ? `color-mix(in srgb, ${fill} 85%, ${toward})` : fill
    }

    function sizePanel() {
      if (phone.matches) {
        Object.assign(panel.style, {
          inset: '0 auto auto 0',
          top: viewport ? viewport.offsetTop + 'px' : '0',
          left: viewport ? viewport.offsetLeft + 'px' : '0',
          width: viewport ? viewport.width + 'px' : '100%',
          height: viewport ? viewport.height + 'px' : '100dvh',
          border: '0', borderRadius: '0', boxShadow: 'none',
        })
      } else {
        Object.assign(panel.style, {
          inset: 'auto max(16px, env(safe-area-inset-right)) calc(68px + max(16px, env(safe-area-inset-bottom))) auto',
          width: `min(364px, calc(100vw - ${horizontalInset}))`,
          height: `min(560px, calc(100${CSS.supports('height', '100dvh') ? 'dvh' : 'vh'} - ${verticalInset}))`,
          border: '1px solid ' + panelEdge, borderRadius: '12px',
        })
      }
    }

    // A visitor can open the validated launcher before the chat app has booted.
    let ready = false
    const pending = document.createElement('div')
    const status = document.createElement('span')
    status.setAttribute('role', 'status')
    status.textContent = 'Opening chat...'
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.textContent = 'Close'
    dismiss.addEventListener('click', () => toggle(false))
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = 'Try again'
    retry.hidden = true
    for (const button of [dismiss, retry]) {
      Object.assign(button.style, { font: 'inherit', color: 'inherit', padding: '10px', border: 'none', background: 'transparent', cursor: 'pointer', textDecoration: 'underline' })
    }
    Object.assign(pending.style, { position: 'absolute', inset: '0', background: 'white', color: '#314158', font: '15px/1.5 system-ui', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' })
    pending.append(status, retry, dismiss)
    let timer
    function watchLoad() {
      clearTimeout(timer)
      timer = setTimeout(() => {
        status.textContent = 'Chat is taking longer than usual.'
        retry.hidden = false
      }, 12000)
    }
    retry.addEventListener('click', () => {
      retry.hidden = true
      status.textContent = 'Opening chat...'
      frame.src = frameUrl.href
      watchLoad()
    })

    function showPanel() {
      sizePanel()
      if (phone.matches) panel.showModal()
      else panel.show()
      if (ready) {
        frame.focus()
        send('open')
      } else {
        dismiss.focus()
        watchLoad()
      }
    }

    function send(type) {
      frame.contentWindow?.postMessage({ channel: 'folio-widget', type }, frameUrl.origin)
    }

    function toggle(open) {
      const label = open ? 'Close chat' : 'Open chat'
      launcher.setAttribute('aria-expanded', String(open))
      launcher.setAttribute('aria-label', label)
      launcher.title = label
      icon.style.display = open ? 'none' : 'inline-block'
      closeIcon.hidden = !open
      if (open) {
        showPanel()
      } else {
        panel.close()
        launcher.focus()
      }
    }

    window.addEventListener('message', (event) => {
      if (event.origin !== frameUrl.origin || event.source !== frame.contentWindow || event.data?.channel !== 'folio-widget') return
      if (event.data.type === 'loaded') send('probe')
      const hydrated = event.data.type === 'ready'
      if ((hydrated || event.data.type === 'launcher') && isColor(event.data.color)) {
        if (hydrated && !ready) {
          ready = true
          clearTimeout(timer)
          pending.remove()
          if (panel.open) {
            frame.focus()
            send('open')
          }
        }
        fill = event.data.color
        if (isColor(event.data.ink)) {
          launcher.style.color = event.data.ink
          toward = Number.parseInt(event.data.ink.slice(1), 16) === 0 ? 'white' : 'black'
        }
        if (isColor(event.data.panel)) panel.style.backgroundColor = event.data.panel
        if (isColor(event.data.edge)) panelEdge = event.data.edge
        paintLauncher()
        const glyph = event.data.icon
        outline.setAttribute('d', typeof glyph === 'string' && Object.hasOwn(glyphs, glyph) ? glyphs[glyph] : glyphs.chat)
        launcher.hidden = false
        if (openOnLaunch) {
          openOnLaunch = false
          toggle(true)
        }
      }
      if (event.data.type === 'close' && panel.open) toggle(false)
    })
    panel.addEventListener('cancel', event => {
      event.preventDefault()
      toggle(false)
    })
    phone.addEventListener('change', () => {
      if (!panel.open) return
      panel.close()
      showPanel()
    })
    viewport?.addEventListener('resize', () => { if (panel.open && phone.matches) sizePanel() })
    viewport?.addEventListener('scroll', () => { if (panel.open && phone.matches) sizePanel() })
    launcher.addEventListener('click', () => toggle(!panel.open))
    launcher.addEventListener('pointerenter', event => {
      hovered = event.pointerType === 'mouse'
      paintLauncher()
    })
    launcher.addEventListener('pointerleave', () => { hovered = false; pressed = false; paintLauncher() })
    launcher.addEventListener('pointerdown', () => { pressed = true; paintLauncher() })
    for (const event of ['pointerup', 'pointercancel']) {
      launcher.addEventListener(event, () => { pressed = false; paintLauncher() })
    }
    launcher.addEventListener('focus', () => {
      launcher.style.outlineWidth = '2px'
      launcher.style.outlineOffset = '2px'
      launcher.style.boxShadow = '0 0 0 2px white'
    })
    launcher.addEventListener('blur', () => {
      launcher.style.outlineWidth = '1px'
      launcher.style.outlineOffset = '0'
      launcher.style.boxShadow = 'none'
    })
    launcher.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && panel.open) toggle(false)
    })
    frame.src = frameUrl.href
    panel.append(frame, pending)
    root.append(panel, launcher)
    document.body.append(container)

    // Some hosts replace the body contents during hydration. Restore the
    // same mount once, without installing duplicate listeners or launchers.
    const recovery = new MutationObserver(() => {
      if (container.isConnected || !document.body) return
      recovery.disconnect()
      if (document.querySelector('[data-folio-chat]')) return
      ready = false
      clearTimeout(timer)
      openOnLaunch = openOnLaunch || panel.open
      if (panel.open) panel.close()
      toggle(false)
      launcher.hidden = true
      panel.append(pending)
      document.body.append(container)
    })
    recovery.observe(document.body, { childList: true })
    recovery.observe(document.documentElement, { childList: true })
    setTimeout(() => recovery.disconnect(), 60000)
  }

  if (document.body) install()
  else document.addEventListener('DOMContentLoaded', install, { once: true })
})()
