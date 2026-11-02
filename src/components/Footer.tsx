'use client'

import Image from 'next/image'
import {
  GithubLogo,
  LinkedinLogo,
  InstagramLogo,
  EnvelopeSimple,
  ArrowUp,
} from '@phosphor-icons/react'
import logo from '@/assets/logo.png'

const navLinks = [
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

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="bg-base border-t border-divider py-14 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-10 border-b border-divider">
          {/* Brand Left */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-divider p-1.5 flex items-center justify-center shadow-xs">
              <Image
                src={logo}
                alt="CSSC Emblem"
                width={36}
                height={36}
                className="object-contain"
              />
            </div>
            <div>
              <span className="font-headline font-bold text-base text-ink-heading tracking-tight block">
                CSSC Saida
              </span>
              <span className="text-xs text-ink-muted">
                Faculty of MIT - University of Saida
              </span>
            </div>
          </div>

          {/* Center Navigation Links */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-semibold text-ink-body">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-accent-dark transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Socials & Back to Top Right */}
          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="p-2 rounded-lg bg-white border border-divider text-ink-heading hover:text-accent-dark hover:border-slate-400 transition-all shadow-xs"
            >
              <InstagramLogo size={18} weight="bold" />
            </a>
            <a
              href="https://www.linkedin.com/in/css-club-saida-a73457335"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-2 rounded-lg bg-white border border-divider text-ink-heading hover:text-accent-dark hover:border-slate-400 transition-all shadow-xs"
            >
              <LinkedinLogo size={18} weight="bold" />
            </a>
            <a
              href="https://github.com/css-club"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-2 rounded-lg bg-white border border-divider text-ink-heading hover:text-accent-dark hover:border-slate-400 transition-all shadow-xs"
            >
              <GithubLogo size={18} weight="bold" />
            </a>
            <a
              href="mailto:computersciencesc16@gmail.com"
              aria-label="Email"
              className="p-2 rounded-lg bg-white border border-divider text-ink-heading hover:text-accent-dark hover:border-slate-400 transition-all shadow-xs"
            >
              <EnvelopeSimple size={18} weight="bold" />
            </a>

            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="p-2 rounded-lg bg-white border border-divider text-ink-muted hover:text-ink-heading hover:border-slate-400 transition-all ml-2 shadow-xs"
              title="Back to top"
            >
              <ArrowUp size={18} weight="bold" />
            </button>
          </div>
        </div>

        {/* Copyright notice */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-muted gap-4">
          <p>
            © {new Date().getFullYear()} Computer Science Students Club - Faculty of MIT, University of Saida.
          </p>
          <p className="text-[11px]">
            Built with precision, powered by community.
          </p>
        </div>
      </div>
    </footer>
  )
}
