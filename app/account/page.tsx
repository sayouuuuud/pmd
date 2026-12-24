import { UserRound } from 'lucide-react'
import { PageShell } from '@/components/layout/page-shell'
import { AccountWorkspace } from '@/components/account/account-workspace'

export default function AccountPage() {
  return (
    <PageShell title="حسابي وإعداداتي" englishTitle="Account and Settings" description="ظبّط مساحتك الشخصية بالطريقة التي تناسب يومك." englishDescription="Make your workspace fit the way you work." icon={UserRound}>
      <AccountWorkspace />
    </PageShell>
  )
}
