import policy from './cedar-clinic-policy.json'

export const cedarClinicPolicy = policy

export const cedarClinicPassages = policy.pages.flatMap(({ sections }, pageIndex) =>
  sections.map((section, index) => ({ ...section, page: pageIndex + 1, index })),
)

export type CedarClinicPassage = (typeof cedarClinicPassages)[number]

export function normalizeDemoQuestion(question: string) {
  return question.trim().toLowerCase().replace(/[’']/g, '').replace(/[?.!]+$/, '').replace(/\s+/g, ' ')
}
