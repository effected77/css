'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { List, X } from '@phosphor-icons/react'
import logo from '@/assets/logo.png'

// Vector triangle chevrons matching Koyeb's technical typography (scaled up for high clarity)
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

const menuItems = [
  { href: '#home', label: 'HOME' },
  { href: '#about', label: 'ABOUT' },
  { href: '#testimonials', label: 'VOICES' },
  { href: '#events', label: 'WORKSHOPS' },
  { href: '#how-to-join', label: 'JOIN' },
  { href: '#members', label: 'TEAM' },
  { href: '#gallery', label: 'GALLERY' },
  { href: '#contact', label: 'CONTACT' },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeItem, setActiveItem] = useState('#home')
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)

      if (pathname === '/') {
        const sections = [
          'contact',
          'gallery',
          'members',
          'how-to-join',
          'events',
          'testimonials',
          'about',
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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-24 flex items-center ${
        scrolled
          ? 'bg-[#f8fafc]/95 backdrop-blur-md border-b border-divider shadow-[0_4px_20px_rgba(14,30,46,0.05)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/#home"
          onClick={(e) => handleNavClick(e, '#home')}
          className="flex items-center gap-3 group focus:outline-none shrink-0"
        >
          <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white border border-slate-200/90 p-1 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
            <Image
              src={logo}
              alt="CSSC Club Emblem"
              width={36}
              height={36}
              className="object-contain"
              priority
            />
          </div>
          <span className="font-headline font-extrabold text-2xl tracking-tight text-ink-heading group-hover:text-accent-dark transition-colors leading-none">
            CSSC
          </span>
        </Link>

        {/* Center Nav Bar: Bigger, Crisp White Surface, Site Colors (NO cement grey) */}
        <nav className="hidden lg:flex items-center bg-white/95 backdrop-blur-md border border-slate-200 shadow-[0_4px_18px_rgba(14,30,46,0.06)] px-6 py-2.5 rounded-xl gap-2 xl:gap-3">
          {menuItems.map((item) => {
            const isActive = activeItem === item.href
            const destination = pathname === '/' ? item.href : `/${item.href}`

            return (
              <Link
                key={item.href}
                href={destination}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`font-mono text-xs sm:text-[13px] tracking-wider uppercase px-3 py-1.5 rounded-lg transition-all duration-150 relative ${
                  isActive
                    ? 'text-[#0e7490] bg-[#ecfeff] font-bold border border-[#5ce1e6]/40 shadow-2xs'
                    : 'text-[#334155] font-semibold hover:text-[#0e7490] hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Actions: Bigger Koyeb Buttons with Arrow-Slide & Color-Shift Hover */}
        <div className="hidden sm:flex items-center gap-6 shrink-0">
          {/* Secondary CTA: ▸ LOGIN ◂ */}
          <a
            href="#events"
            onClick={(e) => handleNavClick(e, '#events')}
            className="group inline-flex items-center gap-2 font-mono text-xs sm:text-[13px] font-bold tracking-wider uppercase text-[#0e1e2e] hover:text-[#0e7490] transition-colors py-2.5 px-2 focus:outline-none"
          >
            <TriRight className="group-hover:translate-x-1.5 text-current" />
            <span>LOGIN</span>
            <TriLeft className="group-hover:-translate-x-1.5 text-current" />
          </a>

          {/* Primary CTA: ▸ SIGN UP with 3D Keycap Lip and Arrow-Slide Hover */}
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 bg-[#1c1c1e] text-[#f4f4f5] hover:text-[#5ce1e6] font-mono text-xs sm:text-[13px] font-bold tracking-wider uppercase px-6 py-3 rounded-xl border-t border-white/20 border-x border-white/10 shadow-[0_4px_0_0_#000000] active:translate-y-[2px] active:shadow-[0_2px_0_0_#000000] transition-all focus:outline-none"
          >
            <TriRight className="group-hover:translate-x-1.5 text-current" />
            <span>SIGN UP</span>
          </a>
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
            className="lg:hidden absolute top-24 left-0 right-0 bg-white border-b border-divider shadow-2xl px-6 py-6 space-y-2 z-50"
          >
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
            <div className="pt-4 border-t border-divider flex flex-col gap-3">
              <a
                href="#events"
                onClick={(e) => handleNavClick(e, '#events')}
                className="group w-full inline-flex items-center justify-center gap-2 py-3 font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-ink-heading hover:text-accent-dark border border-divider rounded-xl hover:bg-slate-50 transition-colors"
              >
                <TriRight className="group-hover:translate-x-1.5 text-current" />
                <span>LOGIN</span>
                <TriLeft className="group-hover:-translate-x-1.5 text-current" />
              </a>

              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="group w-full inline-flex items-center justify-center gap-2.5 bg-[#1c1c1e] text-[#f4f4f5] hover:text-[#5ce1e6] font-mono text-xs sm:text-sm font-bold tracking-wider uppercase py-3.5 rounded-xl shadow-[0_4px_0_0_#000000] active:translate-y-[2px] active:shadow-[0_2px_0_0_#000000] transition-all"
              >
                <TriRight className="group-hover:translate-x-1.5 text-current" />
                <span>SIGN UP</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
