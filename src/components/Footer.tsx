'use client'

import Link from 'next/link'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import { useLanguage } from '@/context/LanguageContext'
import {
  GithubLogo,
  LinkedinLogo,
  InstagramLogo,
  EnvelopeSimple,
} from '@phosphor-icons/react'
import FacebookIcon from '@/components/icons/FacebookIcon'

export default function Footer() {
  const { t } = useLanguage()

  const mainLinks = [
    { href: '#home', label: t('nav.home') },
    { href: '#upcoming-event', label: t('nav.upcoming', 'UPCOMING') },
    { href: '#events', label: t('nav.workshops') },
    { href: '#about', label: t('nav.about') },
    { href: '#testimonials', label: t('nav.voices') },
    { href: '#how-to-join', label: t('nav.join') },
    { href: '#members', label: t('nav.team') },
    { href: '#contact', label: t('nav.contact') },
  ]

  const socialLinks = [
    {
      href: 'mailto:computersciencesc16@gmail.com',
      label: 'Email CSSC',
      icon: EnvelopeSimple,
      external: false,
    },
    {
      href: 'https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1',
      label: 'Instagram',
      icon: InstagramLogo,
      external: true,
    },
    {
      href: 'https://www.linkedin.com/in/css-club-saida-a73457335',
      label: 'LinkedIn',
      icon: LinkedinLogo,
      external: true,
    },
    {
      href: 'https://github.com/css-club',
      label: 'GitHub',
      icon: GithubLogo,
      external: true,
    },
    {
      href: 'https://www.facebook.com/profile.php?id=61567373587804',
      label: 'Facebook',
      icon: FacebookIcon,
      external: true,
    },
  ]

  return (
    <footer className="bg-white border-t border-divider relative overflow-hidden pt-12 sm:pt-16 pb-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8 pb-8 border-b border-slate-100">
          <div className="flex items-center gap-3.5 mb-3">
            <div className="relative w-14 h-14 flex items-center justify-center drop-shadow-sm transition-transform hover:scale-105 rounded-2xl overflow-hidden">
              <Image
                src={logo}
                alt="CSS Club Saida Logo"
                width={56}
                height={56}
                className="object-contain rounded-2xl"
              />
            </div>
            <div className="text-left">
              <div className="font-headline font-black text-2xl tracking-tight text-[#0e1e2e]">
                CSSC SAIDA
              </div>
              <div className="font-mono text-xs text-[#0e7490] font-semibold">
                {t('footer.club_subtitle', 'Computer Science Students Club')}
              </div>
            </div>
          </div>

          <p className="max-w-xl text-xs sm:text-sm text-slate-600 font-normal mb-4">
            {t('univ.name')} · {t('univ.faculty')}
          </p>

          {/* Institutional Partners / University & Faculty Logos */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <a
              href="https://www.univ-saida.dz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all hover:scale-105"
              title="University of Saida Dr. Moulay Tahar"
            >
              <img
                src="/images/univ-saida-logo.png"
                alt="University of Saida Logo"
                className="h-9 sm:h-11 w-auto object-contain"
              />
            </a>
            <div
              className="inline-flex items-center p-2 rounded-xl bg-slate-50 border border-slate-200 transition-all"
              title="Faculty of Mathematics, Computer Science & Telecommunications"
            >
              <img
                src="/images/mit-saida-logo.jpg"
                alt="Faculty of MIT Logo"
                className="h-9 sm:h-11 w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Navigation Row */}
        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center justify-center text-center relative z-10 mb-8 max-w-4xl mx-auto"
          style={{ columnGap: '1.75rem', rowGap: '0.75rem' }}
        >
          {mainLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-block py-1 text-xs sm:text-sm font-mono uppercase tracking-wider font-semibold text-slate-800 hover:text-[#0e7490] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Circular Social Badges */}
        <div
          className="flex items-center justify-center relative z-10 mb-6"
          style={{ gap: '1rem' }}
        >
          {socialLinks.map((item) => {
            const Icon = item.icon
            return (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-label={item.label}
                title={item.label}
                className="w-10 h-10 rounded-full bg-white border border-slate-900 shadow-sm flex items-center justify-center text-slate-900 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <Icon size={18} weight="bold" />
              </a>
            )
          })}
        </div>

        {/* Copyright */}
        <div className="text-center relative z-10 mb-6 sm:mb-8 font-mono text-[11px] sm:text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} CSSC Saida · Faculty of MIT,{' '}
            <a
              href="https://www.univ-saida.dz"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0e7490] underline"
            >
              University of Saida
            </a>
            . {t('footer.rights', 'All rights reserved.')}
          </p>
        </div>
      </div>

      {/* Faint Watermark */}
      <div className="w-full overflow-hidden text-center select-none pointer-events-none">
        <span
          className="font-headline font-black uppercase block text-slate-900/[0.045] select-none pointer-events-none"
          style={{
            fontSize: 'clamp(5rem, 19vw, 22rem)',
            lineHeight: 0.78,
            letterSpacing: '-0.05em',
            transform: 'translateY(12%)',
          }}
        >
          CSSC
        </span>
      </div>
    </footer>
  )
}
