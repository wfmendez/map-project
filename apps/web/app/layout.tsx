import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RouteOps — Field-sales operations map',
  description: 'Demo platform for coordinating store visits across distributed retail networks.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
