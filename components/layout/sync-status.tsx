'use client'

import { AlertCircle, CheckCircle2, CloudOff, CloudUpload, HardDrive, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useCommandCenter } from '@/lib/command-center-store'
import { useLanguage } from '@/components/language/language-provider'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function SyncStatus({ hasSession }: { hasSession: boolean }) {
  const { t } = useLanguage()
  const { syncOperations, retryFailedSyncs } = useCommandCenter()
  const [retrying, setRetrying] = useState(false)
  const [online, setOnline] = useState(true)
  const failed = syncOperations.filter((item) => item.status === 'failed')
  const pending = syncOperations.filter((item) => item.status === 'pending')

  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  async function retry() {
    setRetrying(true)
    try {
      await retryFailedSyncs()
    } finally {
      setRetrying(false)
    }
  }

  if (!hasSession) {
    return <Badge variant="secondary"><HardDrive data-icon="inline-start" />{t('حفظ على الجهاز', 'Saved on this device')}</Badge>
  }

  if (!online) {
    return (
      <Badge variant="warning" role="status" aria-live="polite">
        <CloudOff data-icon="inline-start" />
        {t('دون اتصال · التغييرات محفوظة محليًا', 'Offline · Changes saved locally')}
      </Badge>
    )
  }

  if (!syncOperations.length) {
    return (
      <Badge variant="positive" role="status" aria-live="polite">
        <CheckCircle2 data-icon="inline-start" />
        {t('مفيش تغييرات في انتظار المزامنة', 'All changes synced')}
      </Badge>
    )
  }

  if (failed.length) {
    return (
      <div className="flex flex-wrap items-center gap-2" role="alert" aria-live="assertive">
        <Badge variant="destructive">
          <AlertCircle data-icon="inline-start" />
          {t(`${failed.length} تغييرات محفوظة محليًا ولم تتزامن`, `Changes saved locally and waiting to sync: ${failed.length}`)}
        </Badge>
        <Button type="button" size="sm" variant="outline" onClick={retry} disabled={retrying}>
          <RefreshCw data-icon="inline-start" className={retrying ? 'animate-spin' : undefined} />
          {retrying ? t('جارٍ إعادة المحاولة', 'Retrying') : t('إعادة المحاولة', 'Retry')}
        </Button>
      </div>
    )
  }

  return (
    <Badge variant="warning" role="status" aria-live="polite">
      <CloudUpload data-icon="inline-start" />
      {t(`مزامنة ${pending.length} تغييرات`, `Syncing changes: ${pending.length}`)}
    </Badge>
  )
}
