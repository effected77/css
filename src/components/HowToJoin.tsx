'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  UserPlus,
  UsersThree,
  TerminalWindow,
} from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'

export default function HowToJoin() {
  const shouldReduceMotion = useReducedMotion()
  const { t } = useLanguage()

  const steps = [
    {
      stepNumber: t('join.step1_num', 'Step 1'),
      title: t('join.step1_title', 'Fill out the form in just 30 seconds'),
      description: t('join.step1_desc', 'Takes 30 seconds. Tell us your name, academic year, and the tech tracks that interest you.'),
      icon: UserPlus,
      bgPosition: '-right-14 sm:-right-16 top-16 sm:top-20',
    },
    {
      stepNumber: t('join.step2_num', 'Step 2'),
      title: t('join.step2_title', 'Join our community'),
      description: t('join.step2_desc', 'Get access to study rooms, workshop announcements, resource drops, and event updates.'),
      icon: UsersThree,
      bgPosition: '-right-14 sm:-right-18 top-16 sm:top-20',
    },
    {
      stepNumber: t('join.step3_num', 'Step 3'),
      title: t('join.step3_title', 'Show up and start building'),
      description: t('join.step3_desc', 'Pick a workshop or bootcamp from the schedule and walk in. Zero fees, no prerequisites. That\'s it.'),
      icon: TerminalWindow,
      bgPosition: '-right-14 sm:-right-16 top-16 sm:top-20',
    },
  ]

  return (
    <section
      id="how-to-join"
      className="py-20 md:py-28 bg-white relative border-t border-divider overflow-hidden overflow-x-clip scroll-mt-20 md:scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: 2-Column Split Layout matching reference */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-12 mb-14 sm:mb-16">
          <div className="lg:max-w-2xl">
            <motion.h2
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight leading-[1.18]"
            >
              {t('join.heading_part1', 'How to get involved in')}{' '}
              <br className="hidden sm:inline" />
              <span className="relative inline-block text-ink-heading">
                <span>{t('join.heading_part2', 'just 3 simple steps')}</span>
                {/* Organic brush curve in site blue */}
                <svg
                  className="absolute -bottom-2.5 left-0 w-full h-3.5 text-accent-dark overflow-visible"
                  viewBox="0 0 220 14"
                  fill="none"
                  preserveAspectRatio="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4 9.5C50 4 110 3.5 216 8.5"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h2>
          </div>

          <div className="lg:max-w-md lg:pt-3">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-base sm:text-lg text-ink-body font-normal leading-relaxed"
            >
              {t('join.subtitle', 'Getting started is easy! Three steps. Zero fees. No prerequisites. Follow our simple roadmap to join the community, connect with peer mentors, and build real-world software on campus.')}
            </motion.p>
          </div>
        </div>

        {/* 3-Cards Grid matching reference design */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12 sm:mb-16">
          {steps.map((step, idx) => {
            const IconComponent = step.icon
            return (
              <motion.div
                key={step.stepNumber}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="relative rounded-[2rem] bg-[#f8fafc] border border-slate-200/80 p-8 sm:p-10 flex flex-col justify-end min-h-[440px] sm:min-h-[470px] overflow-hidden group hover:border-slate-300 hover:shadow-[0_20px_40px_rgba(14,30,46,0.06)] transition-all duration-300"
              >
                {/* Giant Background Watermark */}
                <div
                  className={`absolute ${step.bgPosition} text-slate-900/[0.045] group-hover:text-accent-dark/[0.08] transition-colors duration-500 pointer-events-none select-none -z-0`}
                  aria-hidden="true"
                >
                  <IconComponent size={420} weight="regular" />
                </div>

                {/* Lower Stack: White squircle icon + Title + Description */}
                <div className="relative z-10">
                  {/* Floating White Squircle Icon */}
                  <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-center text-ink-heading mb-6 group-hover:border-accent-dark/40 group-hover:text-accent-dark group-hover:scale-105 transition-all duration-300">
                    <IconComponent size={28} weight="bold" />
                  </div>

                  {/* Step Title */}
                  <h3 className="font-headline font-bold text-xl sm:text-2xl text-ink-heading tracking-tight mb-3">
                    {step.title}
                  </h3>

                  {/* Step Description */}
                  <p className="text-sm sm:text-base text-ink-body/80 leading-relaxed font-normal">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Primary CTA Action */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex justify-center"
        >
          {/* Primary Keycap Button with Arrow Glide */}
          <Link
            href="/join"
            className="group relative inline-flex items-center justify-center gap-2.5 bg-[#0e1e2e] text-white px-8 py-3.5 rounded-xl font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[0_4px_0_0_#000000] active:translate-y-[2px] active:shadow-[0_2px_0_0_#000000] transition-colors focus:outline-none cursor-pointer"
          >
            <span className="text-accent transition-transform duration-200 group-hover:translate-x-1">▸</span>
            <span className="transition-colors duration-200 group-hover:text-accent">{t('join.btn', 'JOIN CSSC')}</span>
            <span className="text-accent transition-transform duration-200 group-hover:-translate-x-1">◂</span>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
