'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { List, X, ArrowUpRight } from '@phosphor-icons/react'
import logo from '@/assets/logo.png'

const menuItems = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'Why CSSC' },
  { href: '#testimonials', label: 'Voices' },
  { href: '#upcoming-event', label: 'Spotlight' },
  { href: '#events', label: 'Workshops' },
  { href: '#how-to-join', label: 'Join' },
  { href: '#members', label: 'Team' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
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
          'upcoming-event',
          'testimonials',
          'about',
          'home',
        ]
        const scrollPosition = window.scrollY + 140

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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-16 flex items-center ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-divider shadow-[0_4px_20px_rgba(14,30,46,0.06)]'
          : 'bg-base/80 backdrop-blur-sm border-b border-divider/40'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/#home"
          onClick={(e) => handleNavClick(e, '#home')}
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-white border border-divider p-1 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
            <Image
              src={logo}
              alt="CSSC Club Emblem"
              width={36}
              height={36}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-bold text-base tracking-tight text-ink-heading group-hover:text-accent-dark transition-colors leading-none">
              CSSC
            </span>
            <span className="text-[10px] uppercase tracking-wider text-ink-muted leading-tight font-medium">
              Saida CS Club
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/90 p-1 rounded-full border border-divider shadow-xs">
          {menuItems.map((item) => {
            const isActive = activeItem === item.href
            const destination = pathname === '/' ? item.href : `/${item.href}`

            return (
              <Link
                key={item.href}
                href={destination}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-200 relative ${
                  isActive
                    ? 'text-ink-heading bg-base border border-divider/80 shadow-xs'
                    : 'text-ink-body hover:text-ink-heading hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Action Button */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-action text-xs font-bold uppercase tracking-wider px-4 py-2"
          >
            <span>Join CSSC</span>
            <ArrowUpRight size={14} weight="bold" />
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden p-2 rounded-lg bg-white border border-divider text-ink-heading hover:bg-slate-50 transition-colors focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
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
            className="lg:hidden absolute top-16 left-0 right-0 bg-white border-b border-divider shadow-2xl px-5 py-6 space-y-2"
          >
            {menuItems.map((item) => {
              const isActive = activeItem === item.href
              const destination = pathname === '/' ? item.href : `/${item.href}`

              return (
                <Link
                  key={item.href}
                  href={destination}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-ink-heading bg-base border border-divider'
                      : 'text-ink-body hover:text-ink-heading hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <div className="pt-3 border-t border-divider">
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="w-full btn-primary-action text-xs font-bold uppercase tracking-wider py-2.5 flex items-center justify-center gap-2"
              >
                <span>Join CSSC</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
