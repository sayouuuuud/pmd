import { LayoutPanelLeft } from 'lucide-react'
import { BoardWorkspaceLazy } from '@/components/board/board-workspace-lazy'
import { PageShell } from '@/components/layout/page-shell'

export default function BoardPage() {
  return (
    <PageShell
      title="السبورة" englishTitle="Board"
      description="مساحة حرة تحط فيها Sticky Notes وترتب أفكارك بصريًا" englishDescription="Arrange sticky notes and ideas on a visual board."
      icon={LayoutPanelLeft}
    >
      <BoardWorkspaceLazy />
    </PageShell>
  )
}
