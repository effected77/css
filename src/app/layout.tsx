import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, DM_Sans, JetBrains_Mono } from 'next/font/google'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageTransition from '@/components/PageTransition'
import AnimationPreloader from '@/components/AnimationPreloader'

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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#f8fafc',
}

export const metadata: Metadata = {
  title: 'CSSC - Computer Science Students Club | University of Saida',
  description: 'The Computer Science Students Club at the University of Saida. Hands-on workshops, coding bootcamps, peer mentorship, and a community of builders at the Faculty of MIT.',
  openGraph: {
    title: 'CSSC - Where Students Become Engineers',
    description: 'Join the Computer Science Students Club at the University of Saida. Free workshops, bootcamps, and a peer community dedicated to building real software skills.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSans.variable} ${jetbrainsMono.variable} scroll-smooth`}>
      <body className="bg-base font-body text-ink-body antialiased selection:bg-accent/30 selection:text-ink-heading min-h-screen flex flex-col">
        <AnimationPreloader />
        <Navbar />
        <PageTransition>
          <main className="flex-grow">{children}</main>
        </PageTransition>
        <Footer />
      </body>
    </html>
  )
}
