export type PublishingPause = 'admin' | 'unavailable' | null

export function publishingMessage(reason?: PublishingPause) {
  if (reason === 'admin') {
    return 'A Folio administrator has paused public chat for all workspaces. You can still test privately. Check again later.'
  }
  return 'Folio could not verify publishing settings. You can still test privately. Check again or contact support if this continues.'
}
