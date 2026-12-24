import type { Metadata } from 'next'
import { Wallet } from 'lucide-react'
import { MoneyWorkspace } from '@/components/money/money-workspace'
import { PageShell } from '@/components/layout/page-shell'

export const metadata: Metadata = {
  title: 'الفلوس | مساحتي',
  description: 'سجّل مصاريفك، راقب ميزانيتك، وافهم اتجاه إنفاقك.',
}

export default function MoneyPage() {
  return (
    <PageShell
      title="الفلوس" englishTitle="Finances"
      description="سجّل مصاريفك وشوف فلوسك بتروح فين، وحدد ميزانية شهرية" englishDescription="Record expenses, see where your money goes, and set a monthly budget."
      icon={Wallet}
    >
      <MoneyWorkspace />
    </PageShell>
  )
}
