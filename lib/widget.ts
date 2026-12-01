import { folioSrgb } from './folio-brand'

export const widgetAccents = {
  blue: { name: 'Blue', color: folioSrgb.blue },
  teal: { name: 'Teal', color: folioSrgb.teal },
  violet: { name: 'Violet', color: folioSrgb.violet },
  charcoal: { name: 'Charcoal', color: folioSrgb.charcoal },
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
  if (!isWidgetAccent(accent)) return folioSrgb.action
  return accent.startsWith('#') ? accent : widgetAccents[accent as AccentPreset].color
}

function channels(color: string) {
  return [1, 3, 5].map(index => Number.parseInt(color.slice(index, index + 2), 16))
}

function luminance(color: string) {
  const linear = channels(color).map(channel => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
}

export function widgetContrast(a: string, b: string) {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

export function widgetInk(color: string) {
  return widgetContrast(color, folioSrgb.black) >= widgetContrast(color, folioSrgb.white)
    ? folioSrgb.black : folioSrgb.white
}

/** Adapt the rendered fill while retaining the exact stored preference. */
export function widgetAppearance(accent: unknown) {
  const requested = widgetColor(accent)
  const background = folioSrgb.panel
  let fill: string = requested
  if (widgetContrast(fill, background) < 3) {
    const rgb = channels(requested)
    // Find the lightest darkening that clears the boundary threshold.
    let low = 0
    let high = 256
    while (high - low > 1) {
      const mid = Math.floor((high + low) / 2)
      const candidate = '#' + rgb.map(value => Math.floor(value * mid / 256).toString(16).padStart(2, '0')).join('')
      if (widgetContrast(candidate, background) >= 3) {
        low = mid
        fill = candidate
      } else {
        high = mid
      }
    }
  }
  return { fill, ink: widgetInk(fill) }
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
