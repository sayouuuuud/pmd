import { CalendarCheck2 } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { DailyPlanWorkspace } from '@/components/daily-plan/daily-plan-workspace'

export default function DailyPlanPage() {
  return <PageShell title="خطة اليوم" description="خطة مرنة تجمع أهم ما تحتاجه في يومك." icon={CalendarCheck2}><DailyPlanWorkspace /></PageShell>
}
