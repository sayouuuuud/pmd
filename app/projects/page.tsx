import { FolderKanban } from 'lucide-react'
import { ProjectsWorkspace } from '@/components/projects/projects-workspace'
import { PageShell } from '@/components/layout/page-shell'

export default function ProjectsPage() {
  return <PageShell title="المشاريع" englishTitle="Projects" description="تابع مشاريعك بلوحة كانبان وشوف حالة كل مشروع بسهولة" englishDescription="Use a Kanban board to follow each project’s progress." icon={FolderKanban}>
    <ProjectsWorkspace />
  </PageShell>
}
