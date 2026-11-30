export const folioContactEmail = 'hello@awaisnazir.tech'

export const folioQuestionLink = `mailto:${folioContactEmail}?subject=${encodeURIComponent('Question about Folio')}`

export function upgradeRequestLink() {
  const subject = 'Folio plan upgrade request'
  const body = [
    'Hi Awais,',
    '',
    "I'd like to upgrade my Folio workspace. Could you share the available plans and pricing?",
    '',
    'My Folio account email is [your email].',
    'I expect about [number] customer questions per day.',
    '',
    'Thanks,',
    '[your name]',
  ].join('\r\n')

  return `mailto:${folioContactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
