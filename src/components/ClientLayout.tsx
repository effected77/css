'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { LanguageProvider } from '@/context/LanguageContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageTransition from '@/components/PageTransition'
import AnimationPreloader from '@/components/AnimationPreloader'
import JoinTeamModal from '@/components/JoinTeamModal'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isAdmin = pathname?.startsWith('/admin')
  const isQuiz = pathname?.startsWith('/quiz')
  const [isJoinOpen, setIsJoinOpen] = useState(false)

  useEffect(() => {
    const handleOpen = () => setIsJoinOpen(true)
    window.addEventListener('open-join-modal', handleOpen)
    return () => window.removeEventListener('open-join-modal', handleOpen)
  }, [])

  return (
    <LanguageProvider>
      <AnimationPreloader />
      {!isAdmin && !isQuiz && <Navbar />}
      <PageTransition>
        <main className={`flex-grow ${!isHome && !isAdmin && !isQuiz ? 'pt-20 sm:pt-24' : ''}`}>{children}</main>
      </PageTransition>
      {!isAdmin && !isQuiz && <Footer />}
      <JoinTeamModal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} />
    </LanguageProvider>
  )
}
