import { StickyNote } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { NotesWorkspace } from '@/components/notes/notes-workspace'

export default function NotesPage() {
  return <PageShell title="الملاحظات" englishTitle="Notes" description="التقط أفكارك بسرعة وارجع لها وقت ما تحتاج." englishDescription="Capture ideas quickly and find them when you need them." icon={StickyNote}><NotesWorkspace /></PageShell>
}
