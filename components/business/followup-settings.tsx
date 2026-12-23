'use client'
import { useEffect, useState } from 'react'
import { useUnsaved, SaveBar } from '@/components/dashboard/workflow'
import Link from 'next/link'
import { LeadFormEditor } from './lead-form-editor'
import { defaultLeadForm, validateLeadForm, type LeadForm } from '@/lib/lead-forms'
import { Button } from '@/components/ui/button'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'

type Settings = {
  public_fields?: string[]
  lead_form: LeadForm
  capture_leads: boolean
  show_contacts: boolean
  contacts: Record<string, string>
}
export function FollowupSettings() {
  const api = useApiClient()
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<Settings>()
  const [base, setBase] = useState<Settings>()
  const [available, setAvailable] = useState<Record<string, string>>({})
  function reset(data: Settings) {
    const next = {
      ...data,
      public_fields: Object.keys(data.contacts),
      lead_form: data.lead_form || defaultLeadForm,
    }
    setState(next)
    setBase(next)
  }
  useUnsaved(!!state && JSON.stringify(base) !== JSON.stringify(state))
  useEffect(() => {
    void api
      .get('/business')
      .then(({ data }) => {
        const profile = data.profile
        setAvailable({
          email: profile?.contact_email,
          phone: profile?.phone,
          whatsapp: profile?.whatsapp,
        })
      })
      .catch(() => setError('Unable to load contact details. Refresh before sharing.'))
  }, [api])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    void api
      .get<Settings>('/business/follow-up', { signal: controller.signal, timeout: 10000 })
      .then(({ data }) => reset(data))
      .catch((cause) => {
        if (!controller.signal.aborted) setError(handleApiError(cause).message)
      })
    return () => controller.abort()
  }, [api, version])
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (busy || !state) return
    const invalid = validateLeadForm(state.lead_form)
    if (invalid) {
      setError(invalid)
      return
    }
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      const { data } = await api.put<Settings>(
        '/business/follow-up',
        {
          ...state,
          contact_preview: Object.fromEntries(
            (state.public_fields || []).map((key) => [key, available[key]]),
          ),
        },
        { timeout: 10000 },
      )
      reset(data)
      setSaved(true)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="space-y-6">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {!state ? (
        error ? (
          <Button
            variant="outline"
            onClick={() => {
              setError('')
              setVersion((v) => v + 1)
            }}
          >
            Retry settings
          </Button>
        ) : (
          <p role="status">Loading follow-up settings…</p>
        )
      ) : (
        <form onSubmit={save} className="space-y-6">
          <fieldset disabled={busy} className="space-y-6">
            <label className="flex gap-3 items-start">
              <input
                type="checkbox"
                className="mt-1"
                checked={state.capture_leads}
                onChange={(e) => {
                  setSaved(false)
                  setState({ ...state, capture_leads: e.target.checked })
                }}
              />
              <span className="text-sm">
                <strong className="block font-medium">Accept callback requests</strong>Each callback
                request shows its expiry date in Inquiries. No automatic email or live agent.
              </span>
            </label>
            <label className="flex gap-3 items-start">
              <input
                type="checkbox"
                className="mt-1"
                checked={state.show_contacts}
                onChange={(e) => {
                  setSaved(false)
                  setState({ ...state, show_contacts: e.target.checked })
                }}
              />
              <span className="text-sm">
                <strong className="block font-medium">Publish my business contact details</strong>Select
                exactly what a visitor can see.
              </span>
            </label>
            {state.show_contacts && (
              <fieldset>
                <legend>Public contact preview</legend>
                {Object.entries(available)
                  .filter(([, value]) => !!value)
                  .map(([key, value]) => (
                    <label key={key} className="flex gap-2 items-center min-h-11">
                      <input
                        type="checkbox"
                        checked={!!state.public_fields?.includes(key)}
                        onChange={(e) => {
                          setSaved(false)
                          setState({
                            ...state,
                            public_fields: e.target.checked
                              ? [...(state.public_fields || []), key]
                              : state.public_fields?.filter((k) => k !== key),
                          })
                        }}
                      />
                      {key} · {value}
                    </label>
                  ))}
                {!state.public_fields?.length && (
                  <p>Choose a contact or add one to your business profile.</p>
                )}
              </fieldset>
            )}
            <Link className="text-sm underline" href="/dashboard/settings/business">
              Review business contact details
            </Link>
            {!!Object.keys(state.contacts).length && (
              <p className="text-sm text-muted-foreground wrap-anywhere">
                Currently published: {Object.values(state.contacts).join(' · ')}
              </p>
            )}
            <LeadFormEditor
              value={state.lead_form}
              onChange={(form) => {
                setSaved(false)
                setState({ ...state, lead_form: form })
              }}
            />
            <SaveBar
              busy={busy}
              label="Save inquiry form"
              disabled={
                !!(state.show_contacts && !state.public_fields?.length) ||
                (state.lead_form.email === 'hidden' && state.lead_form.phone === 'hidden')
              }
              discard={() => {
                setState(base)
                setError('')
              }}
            />
            {saved && (
              <p role="status" className="text-sm">
                Follow-up settings saved.
              </p>
            )}
          </fieldset>
        </form>
      )}
    </section>
  )
}
