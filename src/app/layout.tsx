import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, DM_Sans, JetBrains_Mono, Cairo } from 'next/font/google'
import ClientLayout from '@/components/ClientLayout'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
  weight: ['500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['400', '500', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#08121d',
}

export const metadata: Metadata = {
  title: 'CSSC - Computer Science Students Club | University of Saida',
  description: 'The Computer Science Students Club at the University of Saida Dr. Moulay Tahar. Hands-on workshops, coding bootcamps, Linux administration, and open-source software engineering at the Faculty of MIT.',
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
  openGraph: {
    title: 'CSSC - Where Students Become Engineers',
    description: 'Join the Computer Science Students Club at the University of Saida Dr. Moulay Tahar. Free workshops, bootcamps, and a peer community dedicated to building real software skills.',
    type: 'website',
    images: ['/images/logo.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${cairo.variable} scroll-smooth`}
    >
      <body suppressHydrationWarning className="bg-base font-body text-ink-body antialiased selection:bg-accent/30 selection:text-ink-heading min-h-screen flex flex-col">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
