import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'neocore',
  description: 'neocore — collectif d\'arts visuels. Laboratoire techno-archéologique : la lumière et la technologie comme médium.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body data-mode="dark" data-tint="off">
        {children}
      </body>
    </html>
  )
}
