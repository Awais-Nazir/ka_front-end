export const MAX_QUESTION_LENGTH = 500
const usageChanged = 'folio:usage-changed'

export function notifyUsageChanged() {
  window.dispatchEvent(new Event(usageChanged))
}

export function watchUsageChanges(refresh: () => void) {
  window.addEventListener(usageChanged, refresh)
  return () => window.removeEventListener(usageChanged, refresh)
}
