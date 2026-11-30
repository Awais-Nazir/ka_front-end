'use client'

import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { upgradeRequestLink } from '@/lib/folio-contact'

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name', maxLength: 100, requiredMessage: 'Enter your name.' },
  { name: 'business', label: 'Business name', autoComplete: 'organization', maxLength: 120, requiredMessage: 'Enter your business name.' },
  { name: 'whatsapp', label: 'WhatsApp number', autoComplete: 'tel', maxLength: 30, requiredMessage: 'Enter a WhatsApp number with a country code.' },
  { name: 'message', label: 'Message', autoComplete: 'off', maxLength: 240, requiredMessage: 'Tell us in one line what you need from Pro.' },
] as const

type FieldName = typeof fields[number]['name']
type FieldErrors = Partial<Record<FieldName, string>>

function UpgradeForm() {
  const prefix = useId()
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitted, setSubmitted] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const nextErrors: FieldErrors = {}
    for (const field of fields) {
      if (!String(values.get(field.name) ?? '').trim()) nextErrors[field.name] = field.requiredMessage
    }

    const whatsapp = String(values.get('whatsapp') ?? '').trim().replace(/[\s().-]/g, '')
    if (!nextErrors.whatsapp && !/^\+[1-9]\d{7,14}$/.test(whatsapp)) {
      nextErrors.whatsapp = 'Start with + and the country code, followed by your number.'
    }

    setErrors(nextErrors)
    const firstInvalid = fields.find(field => nextErrors[field.name])
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`[name="${firstInvalid.name}"]`)?.focus()
      return
    }
    setSubmitted(true)
  }

  if (submitted) return <div className="grid gap-4">
    <p role="status" className="folio-pricing-confirmation">
      <strong>Example confirmation</strong>
      <span>Thanks. We will reply on WhatsApp within one working day.</span>
    </p>
    <DialogClose asChild>
      <Button type="button" className="folio-pricing-primary justify-self-start" ref={button => { button?.focus() }}>Done</Button>
    </DialogClose>
  </div>

  return <form className="grid gap-4" noValidate onSubmit={submit}>
    {fields.map(field => {
      const id = `${prefix}-${field.name}`
      const error = errors[field.name]
      const telephone = field.name === 'whatsapp'
      return <div className="grid gap-2" key={field.name}>
        <Label htmlFor={id}>{field.label}</Label>
        <Input id={id} name={field.name} type={telephone ? 'tel' : 'text'} required
          autoComplete={field.autoComplete} maxLength={field.maxLength} placeholder={telephone ? '+92 …' : undefined}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
        {error && <p id={`${id}-error`} className="folio-pricing-error" role="alert">{error}</p>}
      </div>
    })}
    <Button type="submit" className="folio-pricing-primary justify-self-start">Send message</Button>
  </form>
}

export function UpgradeDialog({ onCloseAutoFocus }: { onCloseAutoFocus: (event: Event) => void }) {
  return <DialogContent className="folio-pricing-dialog motion-reduce:animate-none" onCloseAutoFocus={onCloseAutoFocus}>
    <DialogHeader>
      <DialogTitle>Talk to us about Pro</DialogTitle>
      <DialogDescription>Use sample details to preview the form. Messages stay on this screen.</DialogDescription>
    </DialogHeader>
    <UpgradeForm />
    <p className="folio-pricing-contact"><a href={upgradeRequestLink()}>Email Awais about Pro</a></p>
  </DialogContent>
}
