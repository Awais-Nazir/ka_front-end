import { widgetAccents, type WidgetAccent } from '@/lib/widget'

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
        const accent = name as WidgetAccent
        return <button key={accent} type="button" aria-pressed={value === accent}
          onClick={() => onChange(accent)}
          className="flex min-h-10 items-center gap-2 rounded-lg border border-border px-2.5 text-sm aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground">
          <span className="size-4 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
          {title}
        </button>
      })}
    </div>
  </fieldset>
}
