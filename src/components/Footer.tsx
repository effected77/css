'use client'

import {
  GithubLogo,
  LinkedinLogo,
  InstagramLogo,
  EnvelopeSimple,
  DiscordLogo,
} from '@phosphor-icons/react'

const mainLinks = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'Why CSSC' },
  { href: '#testimonials', label: 'Voices' },
  { href: '#events', label: 'Workshops' },
  { href: '#how-to-join', label: 'Join' },
  { href: '#members', label: 'Team' },
  { href: '#contact', label: 'Contact' },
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
    href: 'https://discord.gg/cssc',
    label: 'Discord',
    icon: DiscordLogo,
    external: true,
  },
]

export default function Footer() {
  return (
    <footer className="bg-white border-t border-divider relative overflow-hidden pt-16 sm:pt-20 pb-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* 1. Centered Navigation Row with Explicit Spacing */}
        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center justify-center text-center relative z-10 mb-8 sm:mb-10 max-w-4xl mx-auto"
          style={{ columnGap: '1.75rem', rowGap: '0.75rem' }}
        >
          {mainLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-block py-1 text-sm font-semibold text-slate-800 hover:text-[#0e7490] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* 2. Centered Circular Social Badges with Dark Outline */}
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
                className="w-11 h-11 rounded-full bg-white border border-slate-900 shadow-sm flex items-center justify-center text-slate-900 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <Icon size={19} weight="bold" />
              </a>
            )
          })}
        </div>

        {/* 3. Centered Copyright Notice */}
        <div className="text-center relative z-10 mb-6 sm:mb-8">
          <p className="text-xs sm:text-sm text-slate-500 font-normal tracking-tight">
            © {new Date().getFullYear()} CSSC Saida · Faculty of MIT, University of Saida. All rights reserved.
          </p>
        </div>
      </div>

      {/* 4. Colossal Faint Watermark Spanning Entire Bottom Container */}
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
