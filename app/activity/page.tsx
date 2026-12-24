import { Activity } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { ActivityWorkspace } from '@/components/activity/activity-workspace'

export default function ActivityPage() {
  return <PageShell title="النشاط" englishTitle="Activity" description="راجع وقتك على التطبيقات بجامع Windows تجريبي محلي وآمن." englishDescription="Review time spent in apps using the experimental local Windows activity tracker." icon={Activity}><ActivityWorkspace /></PageShell>
}
