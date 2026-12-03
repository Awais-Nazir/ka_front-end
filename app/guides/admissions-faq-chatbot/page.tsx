import Link from 'next/link'
import { GuideActions, GuidePage } from '@/components/marketing/guide-page'
import { folioContactEmail } from '@/lib/folio-contact'
import { admissionsGuide } from '@/lib/folio-guides'
import { folioPageMetadata, publicPaths } from '@/lib/folio-seo'

export const metadata = folioPageMetadata({
  ...admissionsGuide,
  title: 'Admissions FAQ Chatbot for Training Centres | Folio',
  type: 'article',
})

const admissionsContact = 'mailto:' + folioContactEmail + '?subject=' + encodeURIComponent('Folio admissions chatbot demo')

export default function AdmissionsGuide() {
  return <GuidePage guide={admissionsGuide}>
    <p className="text-lg">An admissions FAQ chatbot gives prospective students a place to ask about course format, prerequisites, and how to apply. Start with one course. Keep seats, individual eligibility, and payment exceptions with your admissions team.</p>

    <section className="space-y-3">
      <h2>Check whether you need a chatbot</h2>
      <p>Look at a recent week of admissions enquiries. Count repeated questions by topic and mark which ones a public answer could have handled. A short FAQ or saved replies may cover a handful of repeat questions. A chatbot is worth testing when useful answers are spread across a prospectus, multiple pages, or staff replies and applicants already have a place to find your link.</p>
    </section>

    <section className="space-y-3">
      <h2>Copy this outline for one course</h2>
      <p>Fill in the answers your team is comfortable publishing, then save the file as a Word document, plain text file, or searchable PDF. Add the date the answers were checked and the admissions contact at the top.</p>
      <dl className="divide-y divide-border rounded-xl border border-border bg-card px-5 sm:px-6">
        {[
          ['Course and format', 'What is covered? Can someone attend online or on campus?'],
          ['Requirements', 'What prior knowledge or qualifications does the course require?'],
          ['Duration', 'How long is the course? Where can students confirm the next batch?'],
          ['Fees', 'What fee is approved for publication, and what does it include? Who confirms quotes or instalments?'],
          ['Registration', 'Can students try a class? How do they apply or speak to admissions?'],
          ['Certificate', 'What does a student receive after completing the course?'],
        ].map(([topic, question]) => <div key={topic} className="py-3">
          <dt className="font-semibold text-foreground">{topic}</dt>
          <dd>{question}</dd>
        </div>)}
      </dl>
      <p>Point applicants to admissions for live seat counts, changed dates, or questions about their own application. Keep identity documents, payment receipts, and student records in your existing application process.</p>
      <p><a href="/guides/admissions-faq-template.txt" download>Download the editable FAQ outline</a></p>
    </section>

    <section className="space-y-3">
      <h2>Test the most common questions and the exceptions</h2>
      <p>Ask the team for five questions applicants actually ask. Use the Folio visitor preview to try them, then test an unlisted batch date, a request for an individual discount, and a personal eligibility question. Correct any unsupported or ambiguous answers before giving applicants the link.</p>
    </section>

    <section className="space-y-3">
      <h2>Run a two-week pilot</h2>
      <p>Place the hosted chat link beside the existing admissions contact on one course page, or share it where applicants already ask about that course. Keep the route to a person visible. Ask a staff member to approve changes whenever the source is updated.</p>
      <p>Review the Questions inbox during the pilot. Record which topics people asked about, where the chatbot had to refer them to staff, and whether staff saw fewer repeat enquiries compared with a similar week. Check enrolments separately with the admissions team.</p>
    </section>

    <section className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2>Try it with one course FAQ</h2>
      <p>Use Folio to test your approved FAQ or ask for a walkthrough using a sample course.</p>
      <GuideActions><a href={admissionsContact}>Request an admissions demo</a></GuideActions>
    </section>

    <p>Ready to prepare a file? Follow the <Link href={publicPaths.pdfGuide}>document chatbot setup guide</Link>.</p>
  </GuidePage>
}
