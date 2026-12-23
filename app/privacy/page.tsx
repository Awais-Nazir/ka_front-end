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
      <p>Folio keeps your account name and email, the files you upload, their extracted text, your settings, and your private chats so you can use your workspace. Folio verifies your sign-in before opening your workspace. Documents start private. When you choose a file for a public chatbot, its answers can include information from that file.</p>
    </section>
    <section>
      <h2>What happens in a visitor chat</h2>
      <p>Folio keeps recent conversation context for up to 30 minutes after activity. The business can see recent visitor questions for up to seven days. Please leave out names, phone numbers, medical details, and other sensitive information. Contact the business directly if you need to discuss a private matter.</p>
    </section>
    <section><h2>Optional callback requests and feedback</h2><p>If the business enables callback requests, you may explicitly consent to share your name and email or phone number with it. The callback form shows how long details are kept before you submit. The maximum is 7 days on a trial, 30 on Starter, 60 on Pro and 90 on Business. A plan upgrade never extends an existing request. Callback details are not sent to the AI for answering. Contact details are not independently verified. Answer feedback is attached to the originating chat session. Owner exports are downloaded copies controlled by the business. Manual payment records include the payment reference, amount and verifier.</p></section>
    <section>
      <h2>Booking an appointment</h2>
      <p>When you confirm a time, Folio shares your name, email, meeting topic, time and booking channel with the business for follow-up. These details stay separate from the answer provider. Folio removes the booking from the schedule seven days after its start time. The business may keep its own correspondence. Contact the business to change or cancel your appointment.</p>
    </section>
    <section>
      <h2>Services that help operate Folio</h2>
      <p>Folio uses OpenAI to make document text searchable and to answer questions. When Folio requests an answer, the provider may receive the question, relevant excerpts, and recent conversation context. Providers apply their own retention policies. Folio also uses hosting, email delivery, and error monitoring services to run the app and diagnose problems.</p>
    </section>
    <section>
      <h2>Retention and requests</h2>
      <p>You can remove documents and private chats from your workspace or request account deletion in Settings. Encrypted recovery copies may retain previously saved data; automatic off-server backup scheduling is not currently enabled. For a request to access or correct information, or for help with deletion, email <a href={folioQuestionLink}>{folioContactEmail}</a>. Include the affected account email or chat link and leave out any sensitive details.</p>
    </section>
  </PublicInfoPage>
}
