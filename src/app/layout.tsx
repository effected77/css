import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageTransition from '@/components/PageTransition'
import AnimationPreloader from '@/components/AnimationPreloader'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap', // Optimize font loading
  preload: true
})

export const metadata: Metadata = {
  title: 'Computer Science Students Club',
  description: 'Official website of the Computer Science Students Club - Building the future of tech, one student at a time.',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
  themeColor: '#0a0a16',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-primary text-white`}>
        <AnimationPreloader />
        <Navbar />
        <PageTransition>
          <main>{children}</main>
        </PageTransition>
        <Footer />
      </body>
    </html>
  )
}
