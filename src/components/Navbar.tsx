'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { List, X } from '@phosphor-icons/react'
import logo from '@/assets/logo.png'
import { useLanguage } from '@/context/LanguageContext'

export const TriRight = ({ className = '' }: { className?: string }) => (
  <svg
    width="6"
    height="8"
    viewBox="0 0 6 8"
    fill="currentColor"
    className={`inline-block shrink-0 transition-transform duration-200 ease-out ${className}`}
    aria-hidden="true"
  >
    <path d="M0 0.5L6 4L0 7.5Z" />
  </svg>
)

export const TriLeft = ({ className = '' }: { className?: string }) => (
  <svg
    width="6"
    height="8"
    viewBox="0 0 6 8"
    fill="currentColor"
    className={`inline-block shrink-0 transition-transform duration-200 ease-out ${className}`}
    aria-hidden="true"
  >
    <path d="M6 0.5L0 4L6 7.5Z" />
  </svg>
)

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeItem, setActiveItem] = useState('#home')
  const pathname = usePathname()
  const router = useRouter()
  const { t, language, setLanguage } = useLanguage()

  // Track logo clicks: 5 clicks in less than 3 seconds opens /admin
  const logoClicksRef = useRef<number[]>([])

  const handleLogoClick = (e: React.MouseEvent) => {
    const now = Date.now()
    // Keep only clicks from the last 3 seconds (3000ms)
    logoClicksRef.current = logoClicksRef.current.filter((time) => now - time < 3000)
    logoClicksRef.current.push(now)

    if (logoClicksRef.current.length >= 5) {
      e.preventDefault()
      logoClicksRef.current = []
      router.push('/admin')
      return
    }

    handleNavClick(e as any, '#home')
  }

  const menuItems = [
    { href: '#home', label: t('nav.home') },
    { href: '#upcoming-event', label: t('nav.upcoming', 'UPCOMING') },
    { href: '#events', label: t('nav.workshops') },
    { href: '#about', label: t('nav.about') },
    { href: '#testimonials', label: t('nav.voices') },
    { href: '#how-to-join', label: t('nav.join') },
    { href: '#members', label: t('nav.team') },
    { href: '#contact', label: t('nav.contact') },
  ]

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)

      if (pathname === '/') {
        const sections = [
          'contact',
          'members',
          'how-to-join',
          'testimonials',
          'about',
          'events',
          'upcoming-event',
          'home',
        ]
        const scrollPosition = window.scrollY + 180

        for (const section of sections) {
          const el = document.getElementById(section)
          if (el && el.offsetTop <= scrollPosition) {
            setActiveItem(`#${section}`)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [pathname])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (pathname === '/' && href.startsWith('#')) {
      e.preventDefault()
      const target = document.querySelector(href)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        setActiveItem(href)
        setIsOpen(false)
      }
    } else {
      setIsOpen(false)
    }
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-20 sm:h-24 flex items-center ${
        scrolled
          ? 'bg-[#f8fafc]/95 backdrop-blur-md border-b border-divider shadow-[0_4px_20px_rgba(14,30,46,0.05)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between gap-3">
        {/* Brand with New Official Logo & Secret 5-Click Admin trigger */}
        <Link
          href="/#home"
          onClick={handleLogoClick}
          className="flex items-center gap-3 group focus:outline-none shrink-0"
          title="CSSC"
        >
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 active:scale-95 drop-shadow-sm rounded-2xl overflow-hidden">
            <Image
              src={logo}
              alt="CSS Club Saida Logo"
              width={56}
              height={56}
              className="object-contain w-full h-full pointer-events-none rounded-2xl"
              priority
            />
          </div>
          <span className="font-headline font-extrabold text-2xl sm:text-3xl tracking-tight text-ink-heading group-hover:text-accent-dark transition-colors leading-none select-none">
            CSSC
          </span>
        </Link>

        {/* Center Navigation Bar */}
        <nav
          className={`hidden lg:flex items-center px-3 py-2 rounded-xl gap-1 xl:gap-1.5 transition-all duration-300 ${
            scrolled
              ? 'bg-white/95 backdrop-blur-md border border-slate-200 shadow-[0_4px_18px_rgba(14,30,46,0.06)]'
              : 'bg-transparent border border-transparent shadow-none'
          }`}
        >
          {menuItems.map((item) => {
            const isActive = activeItem === item.href
            const destination = pathname === '/' ? item.href : `/${item.href}`

            return (
              <Link
                key={item.href}
                href={destination}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`font-mono text-[11px] xl:text-xs tracking-wider uppercase px-2 py-1.5 rounded-lg transition-all duration-150 relative whitespace-nowrap ${
                  isActive
                    ? scrolled
                      ? 'text-[#0e7490] bg-[#ecfeff] font-bold border border-[#5ce1e6]/40 shadow-2xs'
                      : 'text-[#0e7490] bg-white/50 font-bold border border-[#5ce1e6]/40'
                    : scrolled
                    ? 'text-[#334155] font-semibold hover:text-[#0e7490] hover:bg-slate-50'
                    : 'text-[#1e293b] font-semibold hover:text-[#0e7490] hover:bg-white/40'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Actions: Clean Language Switcher + Join Button (No Admin button visible) */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {/* Language Switcher (EN / FR / AR) */}
          <div
            className={`flex items-center rounded-lg p-0.5 font-mono transition-all duration-300 ${
              scrolled
                ? 'bg-white border border-slate-200 shadow-2xs'
                : 'bg-transparent border border-slate-300/60 shadow-none'
            }`}
          >
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                language === 'en'
                  ? 'bg-[#0e7490] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="English (Main)"
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('fr')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                language === 'fr'
                  ? 'bg-[#0e7490] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Français"
            >
              FR
            </button>
            <button
              onClick={() => setLanguage('ar')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all font-sans ${
                language === 'ar'
                  ? 'bg-[#0e7490] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="العربية"
            >
              عربي
            </button>
          </div>

          {/* Primary CTA: SIGN UP */}
          <Link
            href="/join"
            className="group inline-flex items-center gap-2 bg-[#1c1c1e] text-[#f4f4f5] hover:text-[#5ce1e6] font-mono text-xs font-bold tracking-wider uppercase px-4 py-2.5 rounded-xl border-t border-white/20 border-x border-white/10 shadow-[0_4px_0_0_#000000] active:translate-y-[2px] active:shadow-[0_2px_0_0_#000000] transition-all focus:outline-none whitespace-nowrap cursor-pointer"
          >
            <TriRight className="group-hover:translate-x-1 text-current" />
            <span>{t('hero.join_club')}</span>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden p-2.5 rounded-xl bg-white border border-divider text-ink-heading hover:bg-slate-50 transition-colors focus:outline-none shadow-xs"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden absolute top-20 sm:top-24 left-0 right-0 bg-white border-b border-divider shadow-2xl px-6 py-6 space-y-2 z-50 max-h-[80vh] overflow-y-auto"
          >
            {/* Language Selector in Mobile Drawer */}
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
              <span className="font-mono text-xs font-bold text-slate-500 uppercase">Language / اللغة</span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 text-xs rounded-md font-bold ${
                    language === 'en' ? 'bg-[#0e7490] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('fr')}
                  className={`px-2.5 py-1 text-xs rounded-md font-bold ${
                    language === 'fr' ? 'bg-[#0e7490] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  FR
                </button>
                <button
                  onClick={() => setLanguage('ar')}
                  className={`px-2.5 py-1 text-xs rounded-md font-bold ${
                    language === 'ar' ? 'bg-[#0e7490] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  عربي
                </button>
              </div>
            </div>

            {menuItems.map((item) => {
              const isActive = activeItem === item.href
              const destination = pathname === '/' ? item.href : `/${item.href}`

              return (
                <Link
                  key={item.href}
                  href={destination}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`block px-4 py-2.5 rounded-lg font-mono text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors ${
                    isActive
                      ? 'text-[#0e7490] bg-[#ecfeff] border border-[#5ce1e6]/40'
                      : 'text-slate-700 hover:text-ink-heading hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}

            <div className="pt-4 border-t border-divider flex flex-col gap-2.5">
              <Link
                href="/join"
                onClick={() => setIsOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2.5 bg-[#1c1c1e] text-[#f4f4f5] font-mono text-xs sm:text-sm font-bold tracking-wider uppercase py-3 rounded-xl border-t border-white/20 shadow-md cursor-pointer"
              >
                <span>{t('hero.join_club')}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
