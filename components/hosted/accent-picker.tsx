import { widgetAccents, widgetColor, type AccentPreset, type WidgetAccent } from '@/lib/widget'

export function AccentPicker({ label, value, onChange, disabled }: {
  label: string
  value: WidgetAccent
  onChange: (accent: WidgetAccent) => void
  disabled?: boolean
}) {
  return <fieldset disabled={disabled}>
    <legend className="mb-2 text-sm font-medium">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {Object.entries(widgetAccents).map(([name, { name: title, color }]) => {
        const accent = name as AccentPreset
        return <button key={accent} type="button" aria-pressed={value === accent}
          onClick={() => onChange(accent)}
          className="flex min-h-10 items-center gap-2 rounded-lg border border-border px-2.5 text-sm aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground">
          <span className="size-4 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
          {title}
        </button>
      })}
    </div>
    <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm">
      <input type="color" value={widgetColor(value)} onChange={event => {
        const chosen = event.currentTarget.value
        if (/^#[0-9a-f]{6}$/i.test(chosen)) onChange(chosen as WidgetAccent)
      }} className="h-10 w-12 cursor-pointer rounded border bg-card p-1" />
      <span>Custom color <span className="text-xs text-muted-foreground">{widgetColor(value).toUpperCase()}</span></span>
    </label>
  </fieldset>
}
