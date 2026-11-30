import { PublicInfoPage } from '@/components/public-info-page'
import { folioQuestionLink } from '@/lib/folio-contact'

export default function NotFound() {
  return <PublicInfoPage title="Page not found">
    <p>This page may have moved. If you followed a link from Folio, <a href={folioQuestionLink}>email Awais</a> with the page address.</p>
  </PublicInfoPage>
}
