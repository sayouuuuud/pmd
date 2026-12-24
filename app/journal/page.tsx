import { BookHeart } from 'lucide-react'
import { JournalWorkspaceLazy } from '@/components/journal/journal-workspace-lazy'
import { PageShell } from '@/components/layout/page-shell'

export default function JournalPage() {
  return (
    <PageShell
      title="اليوميات" englishTitle="Journal"
      description="دوّن يومك ومزاجك، وارجع لأي يوم فات وقتما تحب" englishDescription="Record your day and mood, and revisit past entries."
      icon={BookHeart}
    >
      <JournalWorkspaceLazy />
    </PageShell>
  )
}
