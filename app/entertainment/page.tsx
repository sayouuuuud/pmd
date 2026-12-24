import { Clapperboard } from 'lucide-react'
import { EntertainmentWorkspaceLazy } from '@/components/entertainment/entertainment-workspace-lazy'
import { PageShell } from '@/components/layout/page-shell'

export default function EntertainmentPage() {
  return (
    <PageShell
      title="الترفيه" englishTitle="Entertainment"
      description="اختار وقت راحتك وسجّل التجارب التي تستحق أن تفتكرها." englishDescription="Plan time to unwind and save experiences you want to remember."
      icon={Clapperboard}
    >
      <EntertainmentWorkspaceLazy />
    </PageShell>
  )
}
