'use client'

import { useId, useState, type KeyboardEvent, type Ref } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { normalizeDemoQuestion } from '@/lib/cedar-clinic-example'
import './demo-questions.css'

export type DemoQuestion = { id: string; example: string }

export function DemoQuestionChoices({ questions, onAsk, disabled }: {
  questions: readonly DemoQuestion[]
  onAsk: (question: string, restoreFocus?: boolean) => void
  disabled?: boolean
}) {
  if (!questions.length) return null

  return <div className="folio-demo-actions" role="group" aria-label="Example questions">
    {questions.map(({ id, example }) => <Button key={id} type="button" variant="outline" disabled={disabled}
      onClick={event => onAsk(example, event.detail === 0)}>{example}</Button>)}
  </div>
}

export function DemoQuestionInput({ id, label, descriptionId, inputRef, draft, onChange, onAsk, questions, maxLength, busy, disabled }: {
  id?: string
  label?: string
  descriptionId?: string
  inputRef?: Ref<HTMLInputElement>
  draft: string
  onChange: (text: string) => void
  onAsk: (question: string) => void
  questions: readonly DemoQuestion[]
  maxLength: number
  busy?: boolean
  disabled?: boolean
}) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const prefix = normalizeDemoQuestion(draft)
  const startsWith = prefix ? questions.filter(({ example }) => normalizeDemoQuestion(example).startsWith(prefix)) : []
  const matches = !startsWith.length && prefix.length > 1
    ? questions.filter(({ example }) => normalizeDemoQuestion(example).includes(` ${prefix}`))
    : startsWith
  const expanded = open && !busy && !disabled && matches.length > 0
  const selected = expanded ? matches[active] : undefined

  function dismiss() {
    setOpen(false)
    setActive(-1)
  }

  function choose(question: string) {
    dismiss()
    onAsk(question)
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || busy || disabled) return
    if (event.key === 'Escape' && expanded) {
      event.preventDefault()
      event.stopPropagation()
      dismiss()
    }
    if (event.key === 'Enter' && selected) {
      event.preventDefault()
      choose(selected.example)
    }
    if (event.key === 'Enter' && !selected) dismiss()
    if (matches.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      setOpen(true)
      setActive(index => event.key === 'ArrowDown'
        ? (index + 1) % matches.length
        : index <= 0 ? matches.length - 1 : index - 1)
    }
  }

  return <>
    <Input id={id} ref={inputRef} type="text" value={draft} maxLength={maxLength} dir="auto" autoComplete="off"
      role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={expanded ? listId : undefined}
      aria-activedescendant={selected ? `${listId}-${selected.id}` : undefined}
      aria-label={label} aria-describedby={descriptionId} enterKeyHint="send"
      placeholder={busy ? 'Waiting for an answer…' : 'Type a question…'} readOnly={busy}
      onFocus={() => setOpen(true)} onBlur={dismiss} onKeyDown={navigate} onChange={event => {
        onChange(event.target.value)
        setOpen(true)
        setActive(-1)
      }} />
    {expanded && <ul id={listId} className="folio-demo-suggestions" role="listbox" aria-label="Matching example questions">
      {matches.map(({ id: questionId, example }) => <li key={questionId} id={`${listId}-${questionId}`} role="option"
        aria-selected={selected?.id === questionId} onMouseDown={event => event.preventDefault()}
        onClick={() => choose(example)}>{example}</li>)}
    </ul>}
  </>
}
