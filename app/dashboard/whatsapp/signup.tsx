import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/system'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'

export type Options = { appId: string; configId: string; version: string }
type SDK = {
  init: (options: object) => void
  login: (callback: (response: {authResponse?: {code?: string}}) => void, options: object) => void
}
type Props = {
  config: Options
  existing?: boolean
  refresh: () => Promise<void>
}

export function Signup({config, existing, refresh}: Props) {
  const api = useApiClient()
  const [app, setApp] = useState(existing ?? true)
  const [pin, setPin] = useState('')
  const [nonce, setNonce] = useState('')
  const [sdk, setSdk] = useState<SDK>()
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const cancel = useRef<(() => void) | null>(null)
  useEffect(() => () => cancel.current?.(), [])

  async function start() {
    setProgress('Preparing secure sign-in…')
    setError('')
    try {
      setNonce((await api.post('/bot/whatsapp/start')).data.nonce)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally { setProgress('') }
  }

  function launch() {
    if (!sdk || !nonce || cancel.current) return
    setError('')
    setProgress('Complete setup in the Meta window…')
    let code = ''
    let assets: {waba_id: string; phone_number_id?: string} | undefined
    const timer = window.setTimeout(() => fail('Signup timed out. Allow pop-ups and try again.'), 900000)
    function cleanup() {
      window.removeEventListener('message', receive)
      clearTimeout(timer)
      cancel.current = null
    }
    function fail(message: string) {
      if (cancel.current !== cleanup) return
      cleanup()
      setError(message)
      setProgress('')
      setNonce('')
      setPin('')
    }
    async function finish() {
      if (!assets || !code || cancel.current !== cleanup) return
      cleanup()
      setProgress('Verifying your number and connecting webhooks…')
      setPin('')
      setNonce('')
      try {
        await api.post('/bot/whatsapp/connect', {nonce, code, waba: assets.waba_id,
          phone: assets.phone_number_id, coexist: app, pin: app ? undefined : pin}, {timeout: 65000})
      } catch (cause) { setError(handleApiError(cause).message) }
      finally { await refresh(); setProgress('') }
    }
    function receive(event: MessageEvent) {
      if (!['https://www.facebook.com','https://web.facebook.com','https://business.facebook.com'].includes(event.origin)) return
      let payload
      try { payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data } catch { return }
      if (payload?.type !== 'WA_EMBEDDED_SIGNUP') return
      if (['CANCEL','ERROR'].includes(payload.event)) return fail('Setup stopped. Check Meta permissions and try again.')
      if (!payload.event?.startsWith('FINISH')) return
      if (payload.event !== (app ? 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING' : 'FINISH') ||
          !payload.data?.waba_id || (!app && !payload.data.phone_number_id)) {
        return fail('Select a verified number that matches the connection type you chose.')
      }
      assets = payload.data
      void finish()
    }
    cancel.current = cleanup
    window.addEventListener('message', receive)
    try {
      sdk.login(response => {
        code = response?.authResponse?.code || ''
        if (!code) fail('Sign-in cancelled. Allow pop-ups and try again.')
        else void finish()
      }, {config_id: config.configId, response_type: 'code', override_default_response_type: true,
        extras: {setup: {}, sessionInfoVersion: '3', ...(app && {featureType: 'whatsapp_business_app_onboarding'})}})
    } catch { fail('Could not open Meta. Allow pop-ups and try again.') }
  }

  return <div className="wa-signup">
    {existing === undefined && <div className="wa-actions" role="group" aria-label="Connection type">
      <Button variant="secondary" disabled={!!progress} aria-pressed={app} onClick={() => {setApp(true); setPin('')}}>{app && <CheckIcon size={16} aria-hidden="true"/>}Keep my Business app</Button>
      <Button variant="secondary" disabled={!!progress} aria-pressed={!app} onClick={() => setApp(false)}>{!app && <CheckIcon size={16} aria-hidden="true"/>}Cloud API only</Button>
    </div>}
    <p>{app ? 'Keep WhatsApp Business on your phone. Meta checks eligibility. Have your phone ready to approve the link and keep the app open during sync. Folio requests contact and chat sync but does not save your imported chats.' :
      'Use a dedicated business number. You’ll verify ownership with Meta. For a new number, choose and save a six-digit registration PIN.'}</p>
    {nonce && <Script src="https://connect.facebook.net/en_US/sdk.js" crossOrigin="anonymous" onReady={() => {
      const fb = (window as Window & {FB?: SDK}).FB
      if (!fb) return setError('Meta is unavailable. Reload and try again.')
      fb.init({appId: config.appId, version: config.version, xfbml: false, autoLogAppEvents: false})
      setSdk(fb)
    }} onError={() => setError('Meta could not load. Allow Facebook scripts and reload.')}/>}
    {nonce && !app && <label>Registration PIN for new numbers
      <input type="password" inputMode="numeric" autoComplete="off" disabled={!!progress} maxLength={6} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g,''))}/>
    </label>}
    <div className="wa-actions">
      {!progress && (nonce ? <Button disabled={!sdk || (!!pin && pin.length !== 6)} onClick={launch}>{sdk ? 'Continue with Meta' : 'Loading Meta…'}</Button> :
        <Button variant={existing === undefined ? 'primary' : 'secondary'} onClick={start}>{existing === undefined ? 'Connect WhatsApp' : 'Reconnect with Meta'}</Button>)}
      {progress && <span role="status">{progress}</span>}
      {progress.startsWith('Complete') && <Button variant="secondary" onClick={() => {cancel.current?.(); setProgress(''); setNonce(''); setPin('')}}>Cancel</Button>}
    </div>
    {error && <p role="alert">{error}</p>}
  </div>
}
