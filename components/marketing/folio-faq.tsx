import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { FaqStationeryVignette } from '@/components/marketing/section-art'
import { folioContactEmail, folioQuestionLink } from '@/lib/folio-contact'
import './folio-faq.css'

type AnswerPart = string | { text: string; href: string }
type FAQEntry = { question: string; answer: AnswerPart[] }

const entries: FAQEntry[] = [
  {
    question: 'Do I need a website?',
    answer: ['No, you can share a ', { text: 'public chat link', href: '/dashboard/chatbot' },
      ' on your social profiles, on WhatsApp or by email. Visitors can open it without a Folio account. If you have a website, you can add a ',
      { text: 'chat widget', href: '/help/install-widget' }, ' on its own or use it alongside the link.'],
  },
  {
    question: 'Which documents can visitors ask about?',
    answer: ['Your documents start private. Visitors can ask about the documents you select and save under ',
      { text: 'Visitor documents', href: '/dashboard/chatbot' }, '.'],
  },
  {
    question: 'What happens when the chat can’t answer?',
    answer: ['Visitors see the message you set in ', { text: 'Chat appearance', href: '/dashboard/settings/appearance' },
      '. You can point them to your reception number, email address or booking page.'],
  },
  {
    question: 'Can I see what people ask?',
    answer: ['The ', { text: 'Questions inbox', href: '/dashboard/chatbot/questions' },
      ' shows saved visitor questions from the past seven days and whether each was answered. You can delete entries there.'],
  },
  {
    question: 'What happens if I use all my daily messages?',
    answer: ['Free includes 50 messages a day per workspace, shared by your website widget, shareable link, live chatbot preview and private chats. '
      + 'When you hit the limit, new messages pause until midnight in your workspace time zone. Check ',
      { text: 'Usage', href: '/dashboard/usage' }, ' for your exact reset time.'],
  },
  {
    question: 'How does Folio use my documents?',
    answer: ['Folio stores your documents on its Azure server, and your document library is private to your account. '
      + 'Visitors can see information from documents you share, and OpenAI receives document text for search and relevant excerpts to answer questions. Delete files from your ',
      { text: 'Document library', href: '/dashboard/documents' }, ' and see the ',
      { text: 'Privacy notice', href: '/privacy' }, ' for backups and provider retention.'],
  },
  {
    question: 'Can I update my documents without changing my chat link or reinstalling the widget?',
    answer: ['Yes. Keep at least one ready document selected when you save changes under ',
      { text: 'Visitor documents', href: '/dashboard/chatbot' }, '. Your existing chat link and widget code stay the same.'],
  },
  {
    question: 'Which document formats can I upload?',
    answer: ['Upload an unlocked PDF with selectable text, a Word document (.docx), or a UTF-8 plain text file (.txt). For Google Docs, download a Microsoft Word copy. Scanned PDFs need text recognition first.'],
  },
]

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: entries.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer.map(part => typeof part === 'string' ? part : part.text).join(''),
    },
  })),
}

export function FolioFAQ() {
  return <section className="folio-faq" data-theme="sage" id="faq" aria-labelledby="faq-title">
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
    }} />
    <div className="folio-wrap folio-section folio-faq-layout">
      <div className="folio-faq-contact">
        <h2 id="faq-title">Good to know.</h2>
        <p>Can’t find your question? Email me directly.</p>
        <a className="folio-faq-email" href={folioQuestionLink} aria-label={`Email Awais about Folio at ${folioContactEmail}`}>
          {folioContactEmail}
        </a>
        <p className="folio-faq-byline">
          I’m <a href="https://awaisnazir.tech" target="_blank" rel="noreferrer">Awais</a>, the developer behind Folio.
        </p>
        <FaqStationeryVignette />
      </div>
      <div>
        <div className="folio-faq-questions">
          {entries.map(({ question, answer }) => <details key={question} name="folio-landing-faq">
            <summary>
              {question}
              <ChevronDown aria-hidden="true" />
            </summary>
            <div className="folio-faq-answer-clip">
              <p className="folio-faq-answer">
                {answer.map(part => typeof part === 'string' ? part : <Link href={part.href} key={part.href}>{part.text}</Link>)}
              </p>
            </div>
          </details>)}
        </div>
        <div className="folio-faq-repeat">
          <a href={folioQuestionLink}>Email Awais about Folio</a>
        </div>
      </div>
    </div>
  </section>
}
