'use client'

import { useState } from 'react'
import { useUnsaved, SaveBar } from '@/components/dashboard/workflow'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useApiClient } from '@/lib/auth-context'
import { handleApiError } from '@/lib/api'
import { industries, type BusinessState } from '@/lib/business'
import { dashboardInput } from '@/components/dashboard/page-header'

export function BusinessProfileForm({
  initial,
  guided = false,
  onSaved,
  submitLabel = 'Save business details',
}: {
  guided?: boolean
  initial: BusinessState
  onSaved: (state: BusinessState) => void
  submitLabel?: string
}) {
  const api = useApiClient()

  const [form, setForm] = useState({
    booking_zone: initial.booking_zone || initial.time_zone || 'UTC',
    name: initial.profile?.name || '',
    description: initial.profile?.description || '',
    industry:
      initial.profile?.industry === 'admissions' ? 'education' : initial.profile?.industry || 'other',
    contact_email: initial.profile?.contact_email || '',
    phone: initial.profile?.phone || '',
    whatsapp: initial.profile?.whatsapp || '',
    website: initial.profile?.website || '',
  })
  const [sameNumber, setSameNumber] = useState(
    Boolean(initial.profile?.phone && initial.profile.whatsapp === initial.profile.phone),
  )
  const [differentWhatsApp, setDifferentWhatsApp] = useState(
    Boolean(initial.profile?.whatsapp && initial.profile.whatsapp !== initial.profile.phone),
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [baseline, setBaseline] = useState(form)
  const dirty =
    JSON.stringify({ ...form, whatsapp: sameNumber ? form.phone : form.whatsapp }) !==
    JSON.stringify(baseline)
  useUnsaved(dirty)
  function field(key: keyof typeof form, value: string) {
    setForm((old) => ({ ...old, [key]: value }))
  }
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const { data } = await api.put<BusinessState>(
        '/business',
        { ...form, whatsapp: sameNumber ? form.phone : form.whatsapp },
        { timeout: 15000 },
      )
      setBaseline({ ...form, whatsapp: sameNumber ? form.phone : form.whatsapp })
      onSaved(data)
    } catch (cause) {
      setError(handleApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={save}>
      <fieldset disabled={busy} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="business-name">Business name</Label>
          <Input
            id="business-name"
            value={form.name}
            onChange={(e) => field('name', e.target.value)}
            minLength={2}
            maxLength={120}
            required
            autoComplete="organization"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="business-description">What do you offer? (optional)</Label>
          <Textarea
            id="business-description"
            value={form.description}
            onChange={(e) => field('description', e.target.value)}
            rows={3}
            maxLength={1200}
            placeholder="We offer dental checkups and cleanings in Lahore."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="business-industry">Industry</Label>
          <select
            id="business-industry"
            className={dashboardInput}
            value={form.industry}
            onChange={(e) => field('industry', e.target.value)}
          >
            {industries.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <details open={!guided || undefined}>
          <summary className="min-h-11 cursor-pointer py-3 font-medium">
            Appointment time zone · {form.booking_zone}
          </summary>
          <label>
            Business time zone
            <select
              className={dashboardInput}
              value={form.booking_zone}
              onChange={(e) => field('booking_zone', e.target.value)}
            >
              {Array.from(
                new Set([form.booking_zone, 'UTC', ...(Intl.supportedValuesOf?.('timeZone') || [])]),
              ).map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
        </details>
        <details open={differentWhatsApp || undefined}>
          <summary className="min-h-11 cursor-pointer py-3 font-medium">
            Business contacts (optional)
          </summary>
          <div className="space-y-5 pt-3">
            <p className="workspace-caption">
              Changing a published address or number removes it from visitor chat until you share it
              again in Inquiry form settings. Account email stays separate.
            </p>
            <div className="space-y-2">
              <Label htmlFor="business-email">Business email</Label>
              <Input
                id="business-email"
                type="email"
                value={form.contact_email}
                onChange={(e) => field('contact_email', e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business-phone">Phone number</Label>
              <Input
                id="business-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => field('phone', e.target.value)}
                placeholder="+92 300 1234567"
                autoComplete="tel"
              />
            </div>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={sameNumber}
                onChange={(e) => {
                  setSameNumber(e.target.checked)
                  if (e.target.checked) {
                    setDifferentWhatsApp(false)
                    field('whatsapp', '')
                  } else field('whatsapp', '')
                }}
              />
              Customers can WhatsApp this number
            </label>
            {!sameNumber && (
              <>
                {!differentWhatsApp ? (
                  <Button type="button" variant="ghost" onClick={() => setDifferentWhatsApp(true)}>
                    Use a different WhatsApp number
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="business-whatsapp">WhatsApp number</Label>
                    <Input
                      id="business-whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => field('whatsapp', e.target.value)}
                    />
                  </div>
                )}
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="business-website">Website</Label>
              <Input
                id="business-website"
                type="url"
                value={form.website}
                onChange={(e) => field('website', e.target.value)}
                placeholder="https://yourbusiness.com"
                autoComplete="url"
              />
            </div>
          </div>
        </details>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {dirty && !guided ? (
          <SaveBar
            label={submitLabel}
            busy={busy}
            discard={() => {
              setForm(baseline)
              setSameNumber(!!baseline.phone && baseline.phone === baseline.whatsapp)
              setDifferentWhatsApp(!!baseline.whatsapp && baseline.phone !== baseline.whatsapp)
            }}
          />
        ) : (
          <Button type="submit" disabled={busy}>
            {submitLabel}
          </Button>
        )}
      </fieldset>
    </form>
  )
}
