import { Library } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { LibraryWorkspace } from '@/components/library/library-workspace'

export default function LibraryPage() {
  return <PageShell title="المكتبة" englishTitle="Library" description="اجمع روابطك وقوالبك وملفاتك واربطها بسياق العمل." englishDescription="Collect links, templates, and files and organize them by work context." icon={Library}><LibraryWorkspace /></PageShell>
}

