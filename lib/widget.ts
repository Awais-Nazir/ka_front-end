export const widgetAccents = {
  blue: { name: 'Blue', color: '#314dd5' },
  teal: { name: 'Teal', color: '#08756b' },
  violet: { name: 'Violet', color: '#6e3db2' },
  charcoal: { name: 'Charcoal', color: '#303740' },
} as const

export function widgetEmbedCode(scriptUrl: string, botId: string) {
  return `<script src="${scriptUrl}" data-folio-bot="${botId}" defer></script>`
}

export type AccentPreset = keyof typeof widgetAccents
export type WidgetAccent = AccentPreset | `#${string}`

export function isWidgetAccent(value: unknown): value is WidgetAccent {
  return typeof value === 'string' && (Object.hasOwn(widgetAccents, value) || /^#[0-9a-f]{6}$/i.test(value))
}

export function widgetColor(accent?: unknown) {
  if (!isWidgetAccent(accent)) return widgetAccents.blue.color
  return accent.startsWith('#') ? accent : widgetAccents[accent as AccentPreset].color
}

export function widgetInk(color: string) {
  const channels = [1, 3, 5].map(index => {
    const value = Number.parseInt(color.slice(index, index + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
  return luminance > 0.179 ? '#000000' : '#ffffff'
}

export const widgetIcons = {
  chat: { label: 'Chat bubble', path: 'M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.55-3.1A8.5 8.5 0 1 1 20.5 11.5ZM8.5 10h7m-7 3.5H13' },
  messages: { label: 'Messages', path: 'M13 14H5l-3 3V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2ZM8 18h11l3 3V10a2 2 0 0 0-2-2h-1' },
  help: { label: 'Question mark', path: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM9.1 9a3 3 0 1 1 5.8 1c-.6 1.1-2.9 1.8-2.9 3.5M12 17h.01' },
  headset: { label: 'Headset', path: 'M3 14v-2a9 9 0 0 1 18 0v2m-18 0a2 2 0 0 1 2-2h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2v-2Zm18 0a2 2 0 0 0-2-2h-1a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2v-2Zm-2 4v1a2 2 0 0 1-2 2h-5' },
} as const

export type WidgetIcon = keyof typeof widgetIcons

export function isWidgetIcon(value: unknown): value is WidgetIcon {
  return typeof value === 'string' && Object.hasOwn(widgetIcons, value)
}
