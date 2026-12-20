import Link from 'next/link'
import { PublicInfoPage } from '@/components/public-info-page'
import { folioPageMetadata, publicPaths } from '@/lib/folio-seo'
import { widgetInstallGuides } from '@/lib/widget-install-guides'

export const metadata = folioPageMetadata({
  path: publicPaths.widgetInstall,
  title: 'Install the Folio Chat Widget on Your Website | Folio',
  description: 'Get the Folio embed code for your site builder, add the chat button to your site, and verify it after publishing.',
})

export default function WidgetInstallPage() {
  return <PublicInfoPage title="Install the website widget">
    <p>Need to create your chatbot first? Follow the <Link href={publicPaths.pdfGuide}>document chatbot setup guide</Link>.</p>
    <section>
      <h2>Get your website code</h2>
      <ol className="list-decimal space-y-2 pl-5">
        <li>In Folio, select at least one ready document for your visitor chatbot.</li>
        <li>Open <Link href="/dashboard/chatbot/website">Visitor chatbot → Website</Link> and save the address visitors see in their browser. Include <code>www</code> if your site uses it.</li>
        <li>Choose how your site is built and copy the code for your own chatbot. You can also copy instructions to send to your web editor.</li>
      </ol>
    </section>
    <section>
      <h2>Add the code to your site</h2>
      <div className="space-y-2">
        {Object.values(widgetInstallGuides).map(guide => <details key={guide.name} className="rounded-lg border border-border bg-card px-4">
          <summary className="min-h-11 cursor-pointer py-2 font-medium text-foreground">{guide.name}</summary>
          <div className="space-y-2 pb-4">
            <ol className="list-decimal space-y-1 pl-5">{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
            {'note' in guide && <p>{guide.note}</p>}
            {'docs' in guide && <a href={guide.docs} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">Open {guide.name} documentation</a>}
          </div>
        </details>)}
      </div>
    </section>
    <section>
      <h2>Check the live site</h2>
      <p>After publishing, open your website and look for the chat button in the bottom-right corner. Send a test question. If the button is missing, check that the widget is enabled in Folio and that the saved address matches the live site.</p>
    </section>
  </PublicInfoPage>
}
