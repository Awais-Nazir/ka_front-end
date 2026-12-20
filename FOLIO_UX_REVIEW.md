# Folio UX review

Folio now opens the visitor chatbot after sign-in. Once the owner has saved visitor documents, the shareable link and website setup are the first actions on that page.

## Page review

| Page | What the review found | What changed |
| --- | --- | --- |
| Home | The opening explained PDFs before giving an owner a reason to care. | The first screen explains how customers get answers before booking or buying. The demo starts with a booking question. The page keeps concrete free limits and a clear upgrade inquiry. |
| Sign in and create account | The desktop layout gave unrelated artwork the same space as the form. | The form is centered, has one return action, and uses the same color and typography tokens as the rest of Folio. |
| Password recovery and reset | The fallback screens inherited the same oversized layout. | Both use the same compact auth shell. Clerk still handles the production sign-in flow. |
| Visitor chatbot | The tablet sidebar consumed 244 pixels, and live sharing sat below document and test cards. | Tablets use a drawer. The page puts publishing first when documents are ready and document setup first for a new workspace. The three channel links fit narrow phones. |
| Website setup | The guide and installation status competed for space or became one long stack. | The address and install steps stay in reading order. Wider layouts put installation status alongside the guide. Phones keep a single column. |
| Visitor questions | Status and timestamp read like one long line. | Answer status and time can wrap independently. The document detail action sits with its question. |
| Document library | The narrow file row put the filename and its actions in competition. | The filename has a full row on phones, actions sit below it, and choosing a PDF is the primary action. |
| Private chat | A persistent multi-select took space and depended on a desktop keyboard convention. | The document selector opens on demand and uses checkboxes. New replies follow the conversation while the reader is near the bottom. |
| Usage | Allowance cards stacked at tablet widths, leaving usable space empty. | Tablets get a three-card comparison. Phones use one column. Upgrade visibility still increases at 80% of the message allowance. |
| Settings | Account details competed with the visitor-facing settings owners use to launch their chat. | Edit chat appearance is the first action. Workspace color mode sits alongside account settings. |
| Chat appearance | Two color pickers could produce unrelated public themes. The sample panel floated by itself. | One saved theme applies to both public chats. The preview has an anchored website launcher and a standalone link view. A shortcut jumps to the preview. |
| Hosted chat and website widget | Visitors could see different colors on the two surfaces. | Both load the saved shared color and icon. The website widget and the settings preview use the real conversation panel, including the composer, close control and privacy notice. |

## Verification checklist

1. **Responsive layout** · Reviewed page captures at 320, 390, 820 and 1440 CSS pixels with light and dark coverage. Checked heading and action fit, horizontal overflow, widget frame bounds, and scrolling to the theme preview.
2. **Dark mode** · Added light, dark and system choices. Checked that the selection persists on reload.
3. **Whitespace** · Standardized page gutters, card padding and section spacing. Verified tablet layouts for publishing, settings and usage.
4. **Typography** · Switched interface text to system sans with a size and weight hierarchy. Kept the existing Folio wordmark.
5. **Wording and placement** · Put launch actions on the chatbot page, branding in appearance, and document filters in the private conversation where they apply.
6. **Action hierarchy** · Used primary buttons for creating, publishing, copying or saving the main item. Moved optional and destructive actions away from the primary choice.
7. **Consistency** · Used one button system and shared return links for auth and appearance.
8. **Motion** · Checked sidebar collapse and expansion and verified that reduced-motion preferences disable its transition.
9. **Product priority** · Put visitor chatbot first in navigation and after sign-in. Kept private chat as a separate workspace tool.
10. **Business copy** · Led with the customer decision and showed a concrete booking example. Free limits and upgrade inquiry are visible without a sign-in.
11. **Research** · Recorded the exact references and what each changed below.

## Research used

| How it informed the design | Reference |
| --- | --- |
| Business buyers need enough concrete information to evaluate an offer. The landing page puts plan limits and the demonstration on the public page. | [Nielsen Norman Group — B2B Usability](https://www.nngroup.com/articles/b2b-usability/) |
| The hero explains the customer benefit, identifies the product, and gives a clear starting action. | [Nielsen Norman Group — Homepage Design Principles](https://www.nngroup.com/articles/homepage-design-principles/) |
| Research on unanswered cost and policy questions informed the examples. The copy focuses on giving visitors timely answers about prices, policies, and booking. | [Baymard Institute — How to Reduce Cart Abandonment](https://baymard.com/blog/reduce-cart-abandonment) |
| Labels and instructions use the customer’s task language and put essential information first. | [GOV.UK — Writing for User Interfaces](https://www.gov.uk/service-manual/design/writing-for-user-interfaces) |
| Each section gives the most common next step more visual emphasis. Labels name what each action does. | [GOV.UK Design System — Button](https://design-system.service.gov.uk/components/button/) |
| The narrow-width check covers 320 CSS pixels with attention to two-direction scrolling. | [W3C — Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) |

## Test results

- Captured 120 browser screenshots across 15 views, four widths, and two themes. Automated checks found zero viewport or content overflow failures. The landing page visual lint passed on phone, tablet, and desktop.
- Browser flows passed on phone, tablet, and desktop for onboarding, document selection and consent, publishing, widget install and check-in on a separate origin, pausing, usage, theme changes, and streamed replies. The browser audit used a local API fixture.
- The Clerk development sign-in and sign-up forms rendered at phone, tablet, and desktop widths in both themes. The check covered overflow, form styling, and the presence of the Google option.
- Passed all 45 backend tests and 12 subtests, including the response from both public chat endpoints after a shared theme save. All six frontend streaming tests passed.
- The frontend production build passed with the project's local environment settings.

Research informed the copy and layout. The verification covered UI and functional behavior. Conversion impact is unmeasured.
