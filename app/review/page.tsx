import { ClipboardCheck } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { WeeklyReviewWorkspace } from '@/components/review/weekly-review-workspace'

export default function ReviewPage() {
  return <PageShell title="مراجعة الأسبوع" englishTitle="Weekly Review" description="حوّل أرقام الأسبوع إلى قرارات واضحة للأسبوع القادم." englishDescription="Use this week’s numbers to plan for next week." icon={ClipboardCheck}><WeeklyReviewWorkspace /></PageShell>
}
