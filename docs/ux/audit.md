# Folio route audit

Local Chromium review at 375, 768 and 1280 px. The screenshots use a synthetic workspace, document and visitor. Severity describes the original issue. A dash means no priority action-hierarchy issue identified in the sampled state.

| Route | Purpose and primary action | Finding and outcome |
| --- | --- | --- |
| / | Public introduction and signup | Excluded by brief. |
| /onboarding | Direct new owners to their next step | Low. Automatic routing already provides a manual continuation. |
| /dashboard | Enter workspace | Low. Alias leads to visitor chatbot setup. |
| /auth/login | Sign in | Medium. Legacy field errors appeared on submit. Added touched-field validation and accessible error references. Clerk production UI is provider-managed. |
| /auth/register | Create account | Medium. Same validation issue and inconsistent capitalization. Fixed both. |
| /auth/forgot-password | Request recovery email | —. One email field and a single action. |
| /auth/reset-password | Set a new password | Medium. Missing-token instructions lacked a recovery destination. Added the request link inline. |
| /dashboard/documents | Upload a document | Medium. Sample upload competed with file selection. Made it tertiary and named the file in delete confirmation. |
| /dashboard/chatbot | Publish selected documents, then share the link | High. Routine sharing and disruptive changes were adjacent. Copy is primary, open secondary, WhatsApp tertiary. Access management is disclosed separately and confirmed. |
| /dashboard/chatbot/website | Install and check a widget | High. Enabling or pausing could change public access immediately. Added confirmation. Checking installation now outranks opening the external site. |
| /dashboard/chatbot/questions | Review visitor questions | —. The list and its source details remain the focus. |
| /dashboard/settings/appearance | Customize the chat | Low. Back and jump navigation competed with edits. Demoted ancillary links. Details and theme have separate save operations. |
| /dashboard/settings | Manage appearance or account | —. Account deletion is isolated and requires typed confirmation. |
| /dashboard/chat | Ask a private question | —. The composer is the primary action. |
| /dashboard/usage | Understand allowances and the next reset | —. Upgrade emphasis follows remaining allowance. |
| /dashboard/upgrade | Request a plan change | Low. Quieted inherited back navigation. An actual plan change requires support and billing outside this page. |
| /c/[slug] | Ask a visitor question | —. The primary action is sending the question. |
| /embed/[id] | Ask in the installed chat | —. Access depends on the registered embedding origin. Keep the owner-selected appearance. |
| /demo/cedar-clinic | Try the sample clinic experience | —. Demo entry remains separate from owner controls. |
| /demo/cedar-clinic/chat | Test a sample visitor chat | —. Follow the visitor composer pattern. |
| /guides | Choose a guide | —. The navigation choices have equivalent informational roles. |
| /guides/pdf-to-website-chatbot | Follow document setup | Low. Preserved signup destination using framework navigation. |
| /guides/admissions-faq-chatbot | Follow admissions setup | Low. Same shared guide action. |
| /help/install-widget | Follow installation instructions | —. Platform-specific instructions are grouped. |
| /privacy | Read data-handling terms | —. Reading is the task. |
| /terms | Read service terms | —. Reading is the task. |

## Verification and follow-up

Screenshots are in `screenshots/before` and `screenshots/after`. Local flows exercised registration, PDF upload and deletion, selecting and confirming visitor sources, preview questions, copying a link, canceling reset and publish dialogs, and reaching the plan-request screen. API responses were fixtures. No real account, public link, message allowance or payment was used.

Later: verify production Clerk signup and the externally fulfilled plan change with dedicated test accounts. A timed first-click study with owners would measure whether the revised primary action is identifiable within three seconds.
