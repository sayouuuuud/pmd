import { Repeat } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { HabitsWorkspace } from '@/components/habits/habits-workspace'

export default function HabitsPage() {
  return <PageShell title="العادات" englishTitle="Habits" description="ابنِ استمرارية صغيرة تتراكم إلى تغيير كبير." englishDescription="Build habits one small step at a time." icon={Repeat}><HabitsWorkspace /></PageShell>
}
