export const widgetAccents = {
  blue: { name: 'Blue', color: '#314dd5' },
  teal: { name: 'Teal', color: '#08756b' },
  violet: { name: 'Violet', color: '#6e3db2' },
  charcoal: { name: 'Charcoal', color: '#303740' },
} as const

export type WidgetAccent = keyof typeof widgetAccents

export function isWidgetAccent(value: unknown): value is WidgetAccent {
  return typeof value === 'string' && Object.hasOwn(widgetAccents, value)
}
