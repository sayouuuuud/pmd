import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cairo } from 'next/font/google'
import './globals.css'
import { CommandCenterProvider } from '@/lib/command-center-store'
import { PwaProvider } from '@/components/pwa/pwa-register'
import { ThemeProvider, themeBootstrapScript } from '@/components/theme/theme-provider'
import { LanguageProvider } from '@/components/language/language-provider'
import { languageBootstrapScript } from '@/lib/language'
import { AppModeProvider } from '@/components/layout/app-mode-provider'

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'المساحة الشخصية | مركز القيادة',
  description: 'نظام تشغيل شخصي عربي لتنظيم اليوم والمهام والعادات والحياة.',
  applicationName: 'المساحة الشخصية',
  keywords: ['تنظيم اليوم', 'المهام', 'العادات', 'خطة اليوم', 'مركز القيادة الشخصية'],
  manifest: '/manifest.json',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f6f2' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1117' },
  ],
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" className="bg-background" suppressHydrationWarning>
      <body className={`${cairo.variable} font-sans antialiased`}>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        <script dangerouslySetInnerHTML={{ __html: languageBootstrapScript }} />
        <LanguageProvider>
          <ThemeProvider>
            <PwaProvider>
              <AppModeProvider>
                <CommandCenterProvider>{children}</CommandCenterProvider>
              </AppModeProvider>
            </PwaProvider>
          </ThemeProvider>
        </LanguageProvider>
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  )
}
