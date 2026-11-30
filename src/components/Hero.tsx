'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import GlobeWireframe from '@/components/GlobeWireframe'
import { TriRight, TriLeft } from '@/components/Navbar'
import { useLanguage } from '@/context/LanguageContext'
import { ShieldCheck } from '@phosphor-icons/react'

export default function Hero() {
  const shouldReduceMotion = useReducedMotion()
  const { t, isRTL } = useLanguage()

  return (
    <section
      id="home"
      className="min-h-[100dvh] flex flex-col justify-between pt-24 sm:pt-32 pb-0 bg-base bg-noise relative overflow-hidden"
    >
      {/* Organic Noise Texture Overlay */}
      <div className="absolute inset-0 bg-noise-overlay pointer-events-none z-0 opacity-60" aria-hidden="true" />

      {/* 3D Wireframe Earth Globe Background */}
      <div className="absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] sm:w-[920px] sm:h-[920px] lg:w-[1080px] lg:h-[1080px] pointer-events-none z-0">
        <GlobeWireframe />
      </div>

      {/* Ambient Depth Glow */}
      <div className="absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-accent/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* Main Centered Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center relative z-10 my-auto">
        {/* 1. News / Announcement Pill Badge */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 text-[11px] font-mono font-semibold tracking-widest uppercase text-slate-800 shadow-[0_2px_8px_rgba(14,30,46,0.04)] mb-6 hover:border-slate-300 transition-colors cursor-default"
        >
          <TriRight className="group-hover:translate-x-1 text-accent-dark" />
          <span className="group-hover:text-ink-heading transition-colors">
            {t('hero.badge')}
          </span>
          <TriLeft className="group-hover:-translate-x-1 text-accent-dark" />
        </motion.div>

        {/* 2. Bold High-Impact Headline */}
        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-headline text-ink-heading uppercase tracking-tight leading-[1.08] max-w-4xl mx-auto"
        >
          {t('hero.title_part1')} <br className="hidden sm:inline" />
          <span className="relative inline-block text-ink-heading">
            {t('hero.title_part2')}
            {/* Signature Club Organic Brush Underline */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 20"
              preserveAspectRatio="none"
              className="absolute -bottom-1.5 sm:-bottom-2.5 left-0 w-full h-3 sm:h-4 text-accent-dark -z-10 pointer-events-none opacity-85"
            >
              <path
                d="M 2 12 Q 25 18, 50 13 Q 75 8, 98 12 Q 80 17, 50 16 Q 20 15, 2 12 Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </motion.h1>

        {/* 3. Subtitle */}
        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-base sm:text-lg text-ink-body leading-relaxed max-w-2xl mx-auto mt-6 mb-8"
        >
          {t('hero.description')}
        </motion.p>

        {/* 4. Primary & Secondary CTAs */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 relative z-10"
        >
          {/* Primary CTA */}
          <Link
            href="/join"
            className="group inline-flex items-center gap-2 bg-[#1c1c1e] text-[#f4f4f5] hover:text-[#5ce1e6] font-mono text-xs sm:text-sm font-bold tracking-wider uppercase px-6 sm:px-7 py-3 rounded-lg border-t border-white/20 border-x border-white/10 shadow-[0_3px_0_0_#000000] active:translate-y-[2px] active:shadow-[0_1px_0_0_#000000] transition-all focus:outline-none cursor-pointer"
          >
            <TriRight className="group-hover:translate-x-1.5 text-current" />
            <span>{t('hero.join_club')}</span>
          </Link>

          {/* Secondary CTA */}
          <a
            href="#events"
            className="group inline-flex items-center gap-2 text-[#0e1e2e] hover:text-[#0e7490] font-mono text-xs sm:text-sm font-bold tracking-wider uppercase px-4 py-3 transition-colors focus:outline-none"
          >
            <TriRight className="group-hover:translate-x-1.5 text-current" />
            <span>{t('hero.explore_events')}</span>
            <TriLeft className="group-hover:-translate-x-1.5 text-current" />
          </a>
        </motion.div>
      </div>

      {/* 5. Bottom Docked Impact Metrics Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-12 sm:mt-16 relative z-10">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="bg-white/95 backdrop-blur-md rounded-t-2xl sm:rounded-t-3xl border-t border-x border-divider shadow-[0_-4px_24px_rgba(14,30,46,0.04)] px-6 sm:px-10 py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          {/* Card Label / Left Column */}
          <div className="shrink-0 lg:border-r border-divider lg:pr-8 pb-4 lg:pb-0 border-b lg:border-b-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-accent-dark block mb-0.5">
              {t('univ.name')}
            </span>
            <h3 className="font-headline font-bold text-sm sm:text-base text-ink-heading uppercase tracking-wide leading-tight">
              {t('hero.proven_impact', 'PROVEN CLUB IMPACT BY THE NUMBERS')}
            </h3>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 flex-1">
            {/* Stat 1: Workshops */}
            <div className="flex flex-col">
              <div className="font-headline font-extrabold text-2xl sm:text-3xl text-ink-heading tracking-tight">
                7+
              </div>
              <div className="text-xs text-ink-muted font-medium mt-0.5">
                {t('hero.stat_events')}
              </div>
            </div>

            {/* Stat 2: Attendees */}
            <div className="flex flex-col border-l border-divider/60 pl-6 sm:pl-8">
              <div className="font-headline font-extrabold text-2xl sm:text-3xl text-ink-heading tracking-tight">
                200+
              </div>
              <div className="text-xs text-ink-muted font-medium mt-0.5">
                {t('hero.learners_label', 'Active Student Learners')}
              </div>
            </div>

            {/* Stat 3: Core Leads */}
            <div className="flex flex-col sm:border-l border-divider/60 sm:pl-8">
              <div className="font-headline font-extrabold text-2xl sm:text-3xl text-ink-heading tracking-tight">
                19
              </div>
              <div className="text-xs text-ink-muted font-medium mt-0.5">
                {t('hero.stat_members')}
              </div>
            </div>

            {/* Stat 4: Student-Led */}
            <div className="flex flex-col border-l border-divider/60 pl-6 sm:pl-8">
              <div className="font-headline font-extrabold text-2xl sm:text-3xl text-ink-heading tracking-tight">
                100%
              </div>
              <div className="text-xs text-ink-muted font-medium mt-0.5">
                {t('hero.student_led_label', 'Student-Driven Initiatives')}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
