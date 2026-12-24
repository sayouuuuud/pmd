import { CheckSquare2 } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { TasksWorkspace } from '@/components/tasks/tasks-workspace'

export default function TasksPage() {
  return <PageShell title="المهام" englishTitle="Tasks" description="رتّب شغلك إلى خطوات واضحة قابلة للإنجاز." englishDescription="Break your work into clear, manageable steps." icon={CheckSquare2}><TasksWorkspace /></PageShell>
}
