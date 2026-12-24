import { CalendarCheck2 } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { DailyPlanWorkspace } from '@/components/daily-plan/daily-plan-workspace'

export default function DailyPlanPage() {
  return <PageShell title="خطة اليوم" englishTitle="Daily Plan" description="خطة مرنة تجمع أهم ما تحتاجه في يومك." englishDescription="Bring the most important parts of your day into one flexible plan." icon={CalendarCheck2}><DailyPlanWorkspace /></PageShell>
}
