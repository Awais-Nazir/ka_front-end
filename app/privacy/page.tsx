import { PublicInfoPage } from '@/components/public-info-page'
import { folioContactEmail, folioQuestionLink } from '@/lib/folio-contact'
import { folioPageMetadata, publicPaths } from '@/lib/folio-seo'

export const metadata = folioPageMetadata({
  path: publicPaths.privacy,
  title: 'Privacy | Folio',
  description: 'How Folio handles workspace accounts, uploaded documents, and questions from visitors.',
})

export default function PrivacyPage() {
  return <PublicInfoPage title="Privacy">
    <p>Folio lets businesses answer questions using the files they choose. This page explains how Folio handles information from workspace owners and people using their chats.</p>
    <section>
      <h2>Accounts and documents</h2>
      <p>Folio keeps your account name and email, the files you upload, their extracted text, your settings, and your private chats so you can use your workspace. Clerk handles sign-in. Documents start private. When you choose a file for a public chatbot, its answers can include information from that file.</p>
    </section>
    <section>
      <h2>What happens in a visitor chat</h2>
      <p>Folio keeps recent conversation context for up to 30 minutes after activity. The business can see recent visitor questions for up to seven days. Please leave out names, phone numbers, medical details, and other sensitive information. Contact the business directly if you need to discuss a private matter.</p>
    </section>
    <section>
      <h2>Services that help operate Folio</h2>
      <p>Folio uses OpenAI to make document text searchable and to answer questions. When Folio requests an answer, the provider may receive the question, relevant excerpts, and recent conversation context. Providers apply their own retention policies. Folio also uses hosting, email delivery, and error monitoring services to run the app and diagnose problems.</p>
    </section>
    <section>
      <h2>Retention and requests</h2>
      <p>You can remove documents and private chats from your workspace or request account deletion in Settings. Encrypted recovery copies follow a rolling backup schedule. For a request to access or correct information, or for help with deletion, email <a href={folioQuestionLink}>{folioContactEmail}</a>. Include the affected account email or chat link and leave out any sensitive details.</p>
    </section>
  </PublicInfoPage>
}
