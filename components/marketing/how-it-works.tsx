'use client'

import Link from 'next/link'
import { ArrowRight, Check, FileText, Lock, Mail, PanelTop } from 'lucide-react'
import { PdfDropzone } from '@/components/documents/pdf-dropzone'
import { StatusBadge } from '@/components/documents/status-badge'
import { WidgetGlyph } from '@/components/hosted/widget-glyph'
import { StepOneArt, StepTwoArt } from '@/components/marketing/section-art'
import { Button } from '@/components/ui/button'
import './device-frames.css'
import './how-it-works.css'

function SignupStep({ start }: { start: string }) {
  return <div className="folio-how-signup">
    <StepOneArt />
    <span className="folio-how-email"><Mail size={19} aria-hidden="true" />Email sign-up</span>
    <Button asChild className="folio-primary folio-how-cta">
      <Link href={start}>Create a free chatbot <ArrowRight aria-hidden="true" /></Link>
    </Button>
    <span className="folio-how-check" aria-hidden="true"><Check size={19} /></span>
  </div>
}

function UploadIllustration() {
  return <figure className="folio-how-upload" role="img"
    aria-label="A document drops into the upload area and becomes ready. The file is still private.">
    <div inert aria-hidden="true">
      <StepTwoArt />
      <PdfDropzone className="folio-how-dropzone px-3 py-3 sm:px-3 sm:py-3">
        <FileText className="folio-how-file" size={32} aria-hidden="true" />
        <span>Upload a document</span>
        <span className="folio-how-progress"><span /></span>
      </PdfDropzone>
      <div className="folio-how-document">
        <span className="folio-how-filename">Cedar Clinic policy.pdf</span>
        <div className="folio-how-ready"><StatusBadge status="READY" /></div>
        <span className="folio-how-private"><Lock size={15} />Private</span>
      </div>
    </div>
  </figure>
}

function ShareIllustration() {
  return <figure className="folio-how-share" role="img"
    aria-label="A phone shows a Folio chat link. A laptop shows the chat button on your existing website. Both use the same document.">
    <div aria-hidden="true" className="folio-how-share-tiles">
      <div className="folio-device-phone folio-how-phone">
        <div className="folio-device-phone-screen">
          <div className="folio-how-link-bubble">
            <span className="folio-how-domain">folio.awaisnazir.tech</span>
            <span className="folio-how-slug">/c/cedar-clinic</span>
          </div>
          <span className="folio-how-share-chip">WhatsApp · Link</span>
        </div>
      </div>
      <div className="folio-device-laptop">
        <div className="folio-device-laptop-screen">
          <div className="folio-how-browser">
            <span className="folio-how-browser-bar"><PanelTop size={17} /></span>
            <span className="folio-how-site-label">Your existing website</span>
            <span className="folio-how-chat-bubble"><WidgetGlyph size={22} /></span>
          </div>
        </div>
        <span className="folio-device-laptop-base" />
      </div>
      <div className="folio-how-both">
        <svg viewBox="0 0 300 28" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path pathLength={1} d="M50 0C50 22 150 6 150 28" vectorEffect="non-scaling-stroke" />
          <path pathLength={1} d="M200 0C200 21 150 9 150 28" vectorEffect="non-scaling-stroke" />
        </svg>
        <span><FileText size={22} /></span>
      </div>
    </div>
  </figure>
}

export function HowItWorks({ start }: { start: string }) {
  return <section className="folio-how" data-theme="sage" id="how-it-works" aria-labelledby="how-it-works-title">
    <div className="folio-wrap">
      <h2 id="how-it-works-title">Live in three steps.</h2>
      <div className="folio-how-route">
        <svg className="folio-how-route-wide" aria-hidden="true">
          <line x1="22" y1="22" x2="100%" y2="22" pathLength={1} />
        </svg>
        <svg className="folio-how-route-narrow" aria-hidden="true">
          <line x1="21" y1="0" x2="21" y2="100%" pathLength={1} />
        </svg>
        <ol className="folio-how-steps" role="list">
          <li><span className="folio-how-number" aria-hidden="true">1</span><div>
            <h3>Create an account</h3>
            <p>Free. No card needed.</p>
            <SignupStep start={start} />
          </div></li>
          <li><span className="folio-how-number" aria-hidden="true">2</span><div>
            <h3>Upload your document</h3>
            <p>Your hours, prices, policies.</p>
            <UploadIllustration />
          </div></li>
          <li><span className="folio-how-number" aria-hidden="true">3</span><div>
            <h3>Share it</h3>
            <p>Send a link, add one line to your site, or do both.</p>
            <ShareIllustration />
          </div></li>
        </ol>
      </div>
    </div>
  </section>
}
