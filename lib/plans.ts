// All limits live here. Edit the numbers, the UI updates.

type Plan = {
  messagesPerDay: number
  storedPdfPages: number
  uploadsPerDay: number
  maxPdfSizeMb: number
  widgetWebsites: number
  visitorHistoryDays: number
  visitorChatAppearance: 'Basic' | 'Advanced'
  chatChannels: 'Included' | 'Not included'
  branding: 'Shown' | 'Removable'
  insights: 'Included' | 'Not included'
  customDomain: 'Included' | 'Not included'
}

export const PRO_MULTIPLIER = 4
export const RESET_TIME_LABEL = 'midnight, Pakistan time'

const proRemovesBranding = true

export const FREE: Plan = {
  messagesPerDay: 50,
  storedPdfPages: 10,
  uploadsPerDay: 3,
  maxPdfSizeMb: 5,
  widgetWebsites: 1,
  visitorHistoryDays: 7,
  visitorChatAppearance: 'Basic',
  chatChannels: 'Included',
  branding: 'Shown',
  insights: 'Not included',
  customDomain: 'Not included',
}

export const PRO: Plan = {
  messagesPerDay: FREE.messagesPerDay * PRO_MULTIPLIER,
  storedPdfPages: FREE.storedPdfPages * PRO_MULTIPLIER,
  uploadsPerDay: 5,
  maxPdfSizeMb: 10,
  widgetWebsites: 2,
  visitorHistoryDays: 30,
  visitorChatAppearance: 'Advanced',
  chatChannels: 'Included',
  branding: proRemovesBranding ? 'Removable' : 'Shown',
  insights: 'Included',
  customDomain: 'Included',
}

export const PRO_PRICE_LABEL = 'Talk to us'

type PlanRow = {
  key: keyof Plan
  label: string
  unit?: 'MB' | 'days'
  detail?: string
}

type PlanGroup = { label: string; rows: PlanRow[] }

export const PLAN_GROUPS: PlanGroup[] = [
  {
    label: 'Limits',
    rows: [
      { key: 'messagesPerDay', label: 'Messages per day across all chats' },
      { key: 'storedPdfPages', label: 'Stored document pages' },
      { key: 'uploadsPerDay', label: 'Document uploads per day' },
      { key: 'maxPdfSizeMb', label: 'Maximum size per file', unit: 'MB' },
      { key: 'widgetWebsites', label: 'Websites for your widget' },
      { key: 'visitorHistoryDays', label: 'Visitor message history', unit: 'days' },
    ],
  },
  {
    label: 'Features',
    rows: [
      { key: 'visitorChatAppearance', label: 'Chat customisation' },
      { key: 'chatChannels', label: 'Shareable link and website widget' },
      { key: 'branding', label: '“Powered by Folio” branding' },
      { key: 'insights', label: 'Pro Insights' },
      { key: 'customDomain', label: 'Custom domain on your hosted link', detail: 'For example, chat.yourclinic.pk.' },
    ],
  },
]
