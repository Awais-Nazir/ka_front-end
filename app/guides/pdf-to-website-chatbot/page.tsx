import Link from 'next/link'
import { GuideActions, GuidePage } from '@/components/marketing/guide-page'
import { pdfGuide } from '@/lib/folio-guides'
import { folioPageMetadata, publicPaths } from '@/lib/folio-seo'

export const metadata = folioPageMetadata({
  ...pdfGuide,
  title: 'How to Turn a Document Into a Website Chatbot | Folio',
  type: 'article',
})

export default function PdfChatbotGuide() {
  return <GuidePage guide={pdfGuide}>
    <p className="text-lg">To turn a document into a website chatbot, upload a Word document, text file, or searchable PDF, choose it as a visitor source, and test the answers before publishing. With Folio, you can share a hosted chat link or add the chatbot to your website.</p>

    <section className="space-y-3">
      <h2>1. Pick a document you can share with customers</h2>
      <p>Start with one FAQ, booking policy, service brochure, or course guide. If you use a PDF, highlight a sentence in your PDF viewer and paste it into a plain text editor. If you cannot select the words or the copy comes out garbled, export a new PDF from the original document. Folio needs readable text.</p>
      <p>Use clear headings. Put conditions next to the rules they qualify, such as which bookings a cancellation policy covers. Remove customer records, staff-only instructions, and old prices. When a policy changes, give one person responsibility for updating the source.</p>
    </section>

    <section className="space-y-3">
      <h2>2. Upload it and test the visitor preview</h2>
      <p>Upload the document in Folio and wait until it is ready. In <strong>Visitor chatbot</strong>, select the file you want the chatbot to use. An uploaded document is private until you choose to share it as a visitor source.</p>
      <p>Test a straightforward question, one with an exception, and one the document cannot answer. Check the result against the original document. Repeat a few questions in the words a customer would use.</p>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Clear answer.</strong> “What time do you close on Saturday?” Check the answer against the correct day.</li>
        <li><strong>Exception.</strong> “Can I cancel a group booking on the same day?” Check that the answer includes any conditions.</li>
        <li><strong>Outside the source.</strong> “Can you look up my booking?” The reply should tell the visitor how to reach your team.</li>
      </ul>
    </section>

    <section className="space-y-3">
      <h2>3. Share a link or install the website widget</h2>
      <p>Use a hosted link when you want to test quickly or someone else manages your website. For a chat button on your site, save the live website address in Folio and add its embed code. Follow the <Link href={publicPaths.widgetInstall}>website widget installation guide</Link> for your platform.</p>
      <p>Open the published page on your phone as a visitor. Ask a test question, check how to reach a person, and look at the Questions inbox in Folio. Add missing answers to the approved FAQ only when your team is happy to publish them.</p>
    </section>

    <section className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2>Try it with a sample policy</h2>
      <p>Download the fictional Cedar Clinic policy or try Folio’s live demo before preparing your own document.</p>
      <GuideActions>
        <Link href="/#demo">Try the live demo</Link>
        <a href="/cedar-clinic-policy.pdf" download>Download the sample PDF</a>
      </GuideActions>
    </section>

    <p>Work at a training centre? Start with the <Link href={publicPaths.admissionsGuide}>admissions FAQ checklist</Link>.</p>
  </GuidePage>
}
