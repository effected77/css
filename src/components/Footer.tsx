'use client'

import {
  GithubLogo,
  LinkedinLogo,
  InstagramLogo,
  EnvelopeSimple,
  DiscordLogo,
  ArrowUp,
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

const subLinks = [
  { href: 'https://univ-saida.dz', label: 'Faculty of MIT', external: true },
  { href: 'https://univ-saida.dz', label: 'University of Saida', external: true },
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
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="bg-base border-t border-divider relative overflow-hidden pt-16 sm:pt-20 pb-0 z-10">
      {/* Top Ambient Wash (Electric Cyan / Teal Glow matching site palette) */}
      <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-[#5ce1e6]/25 via-[#5ce1e6]/8 to-transparent pointer-events-none" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] max-w-full h-44 bg-[#5ce1e6]/30 blur-3xl rounded-full pointer-events-none" />

      {/* Floating Back to Top Button (Docked right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <button
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
          className="hidden md:flex absolute right-4 sm:right-6 lg:right-8 top-0 w-10 h-10 rounded-full bg-white border border-slate-300 shadow-xs items-center justify-center text-slate-600 hover:text-slate-900 hover:border-slate-900 hover:bg-[#5ce1e6] active:translate-y-0.5 transition-all duration-200 cursor-pointer z-20"
        >
          <ArrowUp size={16} weight="bold" />
        </button>

        {/* 1. Centered Horizontal Navigation Row with Divider */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-7 gap-y-2.5 text-xs sm:text-sm font-semibold text-ink-heading tracking-tight text-center relative z-10 mb-8 sm:mb-10">
          {mainLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-accent-dark transition-colors"
            >
              {link.label}
            </a>
          ))}

          {/* Divider matching reference layout */}
          <span className="hidden sm:inline-block text-slate-300 font-light px-1 select-none" aria-hidden="true">
            |
          </span>

          {subLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="text-ink-muted hover:text-ink-heading transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* 2. Centered Circular Social Badges with Dark Borders */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 relative z-10 mb-6">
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
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-slate-900 shadow-sm flex items-center justify-center text-slate-900 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <Icon size={18} weight="bold" />
              </a>
            )
          })}
        </div>

        {/* 3. Centered Copyright Notice */}
        <div className="text-center relative z-10 mb-6 sm:mb-8">
          <p className="text-xs sm:text-[13px] text-ink-muted font-medium tracking-tight">
            © {new Date().getFullYear()} CSSC Saida · Faculty of MIT, University of Saida. All rights reserved.
          </p>
        </div>
      </div>

      {/* 4. Giant Faint Brand Watermark Spanning Bottom Container */}
      <div className="w-full overflow-hidden text-center select-none pointer-events-none -mt-4 sm:-mt-8">
        <span className="font-headline font-black tracking-tighter text-slate-900/[0.04] sm:text-slate-900/[0.045] text-[18vw] leading-[0.82] block uppercase">
          CSSC
        </span>
      </div>
    </footer>
  )
}
