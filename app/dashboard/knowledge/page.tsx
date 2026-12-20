import { KnowledgeWorkspace } from '@/components/knowledge/workspace'
import { dashboardPage,PageHeader } from '@/components/dashboard/page-header'
export const metadata={title:'Library · Folio'}
export default function KnowledgePage(){
  return <div className="workspace-page"><PageHeader title="Library"/><KnowledgeWorkspace/></div>
}
