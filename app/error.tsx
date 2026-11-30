'use client'

import { PublicInfoPage } from '@/components/public-info-page'
import { Button } from '@/components/ui/button'
import { folioQuestionLink } from '@/lib/folio-contact'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <PublicInfoPage title="This page couldn’t load">
    <p>If this keeps happening, <a href={folioQuestionLink}>email Awais</a> with the page address.</p>
    <Button type="button" onClick={reset}>Try again</Button>
  </PublicInfoPage>
}
