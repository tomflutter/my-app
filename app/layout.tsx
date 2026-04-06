import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SocialScope — Multi-Platform Views Dashboard',
  description: 'Track views and analytics across YouTube, TikTok, and Instagram in real-time.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="grid-bg min-h-screen">{children}</body>
    </html>
  )
}
