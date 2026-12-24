import { Target } from 'lucide-react'
import { GoalsWorkspace } from '@/components/goals/goals-workspace'
import { PageShell } from '@/components/layout/page-shell'

export default function GoalsPage() {
  return <PageShell title="الأهداف" englishTitle="Goals" description="أهدافك الكبيرة مقسّمة لمشاريع صغيرة، مع نسبة تقدم واضحة" englishDescription="Break large goals into smaller projects and track their progress." icon={Target}>
    <GoalsWorkspace />
  </PageShell>
}
