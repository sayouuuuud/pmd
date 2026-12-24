import { LayoutDashboard } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { WorkDashboard } from '@/components/workspace/work-dashboard'

export default function WorkspaceDashboardPage() {
  return <PageShell title="لوحة الشغل" englishTitle="Work Dashboard" description="صورة مركزة للعملاء والمشاريع والمهام والدفعات" englishDescription="Get an overview of clients, projects, tasks, and payments." icon={LayoutDashboard}>
    <WorkDashboard />
  </PageShell>
}
