'use client'

import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Sparkle, TerminalWindow, UsersThree, CalendarCheck } from '@phosphor-icons/react'
import logo from '@/assets/logo.png'

export default function Hero() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="home"
      className="min-h-[100dvh] flex items-center pt-20 pb-12 bg-base relative overflow-hidden"
    >
      {/* Subtle Cyan Mesh Backdrop (Light ambient tone) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-accent/15 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-12 right-12 w-64 h-64 bg-white/80 blur-[80px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Core Value Proposition */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* 1. Eyebrow */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-divider text-ink-heading shadow-xs text-xs font-semibold tracking-wider uppercase mb-5"
            >
              <Sparkle size={13} weight="fill" className="text-accent-dark" />
              <span>Faculty of MIT - University of Saida</span>
            </motion.div>

            {/* 2. Headline */}
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold font-headline text-ink-heading tracking-tight leading-[1.08] mb-5"
            >
              Building the Next Wave of{' '}
              <span className="relative inline-block text-ink-heading">
                <span className="relative z-10">Software Builders</span>
                <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
              </span>
            </motion.h1>

            {/* 3. Subtext (Max 20 words) */}
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base sm:text-lg text-ink-body leading-relaxed max-w-[54ch] mb-8"
            >
              Empowering university students with hands-on software workshops, practical bootcamps, and a supportive engineering community.
            </motion.p>

            {/* 4. CTAs */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap items-center gap-4"
            >
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-action"
              >
                <span>Join CSSC</span>
                <ArrowRight size={16} weight="bold" />
              </a>

              <a
                href="#events"
                className="btn-secondary-action"
              >
                <span>Explore Events</span>
              </a>
            </motion.div>
          </div>

          {/* Right Column: Interactive Tech Stage */}
          <div className="lg:col-span-5 relative flex justify-center items-center">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative w-full max-w-md"
            >
              <div className="relative rounded-2xl bg-white border border-divider p-6 sm:p-8 shadow-[0_20px_50px_rgba(14,30,46,0.08)]">
                {/* Header Strip inside Card */}
                <div className="flex items-center justify-between pb-4 border-b border-divider mb-6">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-accent border border-navy/20" />
                    <span className="font-headline font-semibold text-xs tracking-wider text-ink-heading uppercase">
                      CSSC Innovation Lab
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-ink-muted">Saida, DZ</span>
                </div>

                {/* Central Club Emblem Stage */}
                <div className="relative py-4 flex flex-col items-center justify-center">
                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-base border border-divider p-4 flex items-center justify-center shadow-inner group">
                    <Image
                      src={logo}
                      alt="CSSC Official Emblem"
                      width={180}
                      height={180}
                      className="object-contain drop-shadow-sm transition-transform duration-500 group-hover:scale-105"
                      priority
                    />
                  </div>

                  <div className="text-center mt-5">
                    <h3 className="font-headline font-bold text-lg text-ink-heading">
                      Computer Science Students Club
                    </h3>
                    <p className="text-xs text-ink-muted mt-1">
                      Hands-on learning - Code - Community
                    </p>
                  </div>
                </div>

                {/* Tri-Metric Mini Bar */}
                <div className="grid grid-cols-3 gap-2.5 mt-6 pt-5 border-t border-divider text-center">
                  <div className="bg-base rounded-xl p-2.5 border border-divider">
                    <div className="flex justify-center text-accent-dark mb-1">
                      <TerminalWindow size={16} weight="duotone" />
                    </div>
                    <div className="font-headline font-bold text-base text-ink-heading">6+</div>
                    <div className="text-[10px] text-ink-muted uppercase font-medium">Bootcamps</div>
                  </div>

                  <div className="bg-base rounded-xl p-2.5 border border-divider">
                    <div className="flex justify-center text-accent-dark mb-1">
                      <UsersThree size={16} weight="duotone" />
                    </div>
                    <div className="font-headline font-bold text-base text-ink-heading">200+</div>
                    <div className="text-[10px] text-ink-muted uppercase font-medium">Attendees</div>
                  </div>

                  <div className="bg-base rounded-xl p-2.5 border border-divider">
                    <div className="flex justify-center text-accent-dark mb-1">
                      <CalendarCheck size={16} weight="duotone" />
                    </div>
                    <div className="font-headline font-bold text-base text-ink-heading">19</div>
                    <div className="text-[10px] text-ink-muted uppercase font-medium">Core Leads</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
