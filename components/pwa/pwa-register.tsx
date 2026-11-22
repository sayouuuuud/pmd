'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type InstallPrompt = Event & { prompt: () => Promise<void> }
type PwaActions = { canInstall: boolean; updateReady: boolean; install: () => Promise<void>; applyUpdate: () => void; notice: string }
const PwaContext = createContext<PwaActions | null>(null)

export function PwaProvider({ children }: { children: ReactNode }) {
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
  const [updateReady, setUpdateReady] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    let active = true
    const hadController = Boolean(navigator.serviceWorker.controller)
    const handleInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPrompt) }
    const handleInstalled = () => setInstallPrompt(null)
    const handleController = () => { if (hadController) window.location.reload() }
    window.addEventListener('beforeinstallprompt', handleInstall)
    window.addEventListener('appinstalled', handleInstalled)
    navigator.serviceWorker.addEventListener('controllerchange', handleController)
    void navigator.serviceWorker.register('/service-worker.js', { scope: '/', updateViaCache: 'none' }).then(registration => {
      if (!active) return
      if (registration.waiting) setUpdateReady(true)
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing
        worker?.addEventListener('statechange', () => {
          if (active && worker.state === 'installed' && navigator.serviceWorker.controller) setUpdateReady(true)
        })
      })
    }).catch(() => undefined)
    return () => {
      active = false
      window.removeEventListener('beforeinstallprompt', handleInstall)
      window.removeEventListener('appinstalled', handleInstalled)
      navigator.serviceWorker.removeEventListener('controllerchange', handleController)
    }
  }, [])

  async function install() {
    if (!installPrompt) return
    const prompt = installPrompt
    setInstallPrompt(null)
    setNotice('')
    try { await prompt.prompt() } catch { setNotice('تعذر فتح التثبيت. جرّب من قائمة المتصفح.') }
  }

  function applyUpdate() {
    void navigator.serviceWorker.ready.then(registration => {
      registration.waiting?.postMessage({ type: 'SKIP_WAITING' })
      setUpdateReady(false)
    })
  }

  return <PwaContext.Provider value={{ canInstall: Boolean(installPrompt), updateReady, install, applyUpdate, notice }}>{children}</PwaContext.Provider>
}

export function usePwa() {
  const context = useContext(PwaContext)
  if (!context) throw new Error('usePwa requires PwaProvider')
  return context
}
