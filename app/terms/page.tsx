import Link from 'next/link'
import { PublicInfoPage } from '@/components/public-info-page'
import { folioContactEmail, folioQuestionLink } from '@/lib/folio-contact'
import { folioPageMetadata, publicPaths } from '@/lib/folio-seo'

export const metadata = folioPageMetadata({
  path: publicPaths.terms,
  title: 'Terms of Use | Folio',
  description: 'Terms for using Folio, choosing public sources, and sharing a chatbot with customers.',
})

export default function TermsPage() {
  return <PublicInfoPage title="Terms of use">
    <p>Folio gives workspace owners a chatbot they can share by link or add to a website. These terms describe how to use Folio and what to expect from its answers.</p>
    <section>
      <h2>What you can upload and share</h2>
      <p>Upload only content you have permission to use. Before making a file available to visitors, check that it contains only material you intend to share. Keep patient records, private customer records, passwords, and other sensitive or confidential material out of visitor chat.</p>
    </section>
    <section>
      <h2>Review your chatbot before you publish</h2>
      <p>Answers are generated and can be incomplete or wrong. Test the chatbot on your own information, keep your files current, and provide a way to contact your business. Use it for information such as hours, appointments, and services. For medical care or other professional advice, speak to a qualified person directly.</p>
    </section>
    <section>
      <h2>Limits and acceptable use</h2>
      <p>Your plan includes upload and message limits. The daily message allowance is shared across your workspace. Use the service lawfully and respect the privacy and rights of other people. Folio may restrict abusive traffic or pause a chat to protect visitors and other accounts.</p>
    </section>
    <section>
      <h2>Questions</h2>
      <p>Contact <a href={folioQuestionLink}>{folioContactEmail}</a> about your account or these terms. Read the <Link href="/privacy">privacy notice</Link> for information about how Folio handles data.</p>
    </section>
  </PublicInfoPage>
}
