'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ClipboardText, DiscordLogo, DoorOpen, ArrowRight, CheckCircle, Sparkle } from '@phosphor-icons/react'

export default function HowToJoin() {
  const shouldReduceMotion = useReducedMotion()

  const steps = [
    {
      number: '01',
      title: 'Fill Out the Form',
      badge: '30 seconds',
      description: 'Takes 30 seconds. Tell us your name, year, and what interests you.',
      icon: ClipboardText,
      detail: 'Quick survey to match your technical interests',
    },
    {
      number: '02',
      title: 'Join the Discord',
      badge: 'Community Lab',
      description: 'Get access to study rooms, event announcements, and your cohort channel.',
      icon: DiscordLogo,
      detail: 'Connect directly with peers and mentors',
    },
    {
      number: '03',
      title: 'Show Up',
      badge: 'Free Walk-in',
      description: 'Pick a workshop or bootcamp from the schedule and walk in. That\'s it.',
      icon: DoorOpen,
      detail: 'No prerequisites or prior screening required',
    },
  ]

  return (
    <section id="how-to-join" className="py-20 md:py-28 bg-white relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Focused vertical stack, NO generic eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            How to Get{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">Involved</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body font-medium leading-relaxed">
            Three steps. Zero fees. No prerequisites.
          </p>
        </div>

        {/* 3-Step Interactive Process Architecture */}
        <div className="relative mb-14">
          {/* Desktop Connecting Flow Track */}
          <div className="hidden lg:block absolute top-1/2 left-[12%] right-[12%] -translate-y-8 h-[2px] bg-gradient-to-r from-accent/20 via-accent to-accent/20 -z-0" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative z-10">
            {steps.map((step, idx) => {
              const IconComponent = step.icon
              return (
                <motion.div
                  key={step.number}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="rounded-2xl bg-base border border-divider p-6 sm:p-8 flex flex-col justify-between hover:border-slate-400 hover:shadow-[0_12px_32px_rgba(14,30,46,0.06)] transition-all duration-300 group shadow-xs relative"
                >
                  <div>
                    {/* Top Step Pill & Number Stage */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 rounded-xl bg-white border border-divider flex items-center justify-center text-accent-dark shadow-xs group-hover:scale-105 group-hover:border-accent transition-all duration-300">
                        <IconComponent size={24} weight="duotone" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-white border border-divider text-[11px] font-semibold text-ink-muted">
                          {step.badge}
                        </span>
                        <span className="font-headline font-bold text-2xl text-ink-heading/30 group-hover:text-accent-dark transition-colors">
                          {step.number}
                        </span>
                      </div>
                    </div>

                    {/* Step Title & Primary Copy */}
                    <h3 className="font-headline font-bold text-xl sm:text-2xl text-ink-heading mb-3">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-ink-body leading-relaxed mb-4">
                      {step.description}
                    </p>
                  </div>

                  {/* Micro Detail Anchor */}
                  <div className="pt-4 border-t border-divider flex items-center gap-2 text-xs text-ink-muted font-medium">
                    <CheckCircle size={15} weight="fill" className="text-accent-dark shrink-0" />
                    <span>{step.detail}</span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Conversion Action Strip */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="rounded-2xl bg-base border border-divider p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs"
        >
          <div className="flex items-center gap-3.5 text-left">
            <div className="w-10 h-10 rounded-xl bg-white border border-divider flex items-center justify-center text-accent-dark shadow-xs shrink-0">
              <Sparkle size={20} weight="fill" />
            </div>
            <div>
              <div className="font-headline font-bold text-base text-ink-heading">
                Ready to start building?
              </div>
              <div className="text-xs text-ink-muted">
                Free membership for all University of Saida students. No experience needed.
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto btn-primary-action text-xs font-bold uppercase tracking-wider py-3 px-6"
            >
              <span>Join CSSC</span>
              <ArrowRight size={16} weight="bold" />
            </a>

            <a
              href="#upcoming-event"
              className="text-xs text-ink-muted hover:text-ink-heading font-semibold px-3 py-2 transition-colors whitespace-nowrap"
            >
              Already a member? Jump to spotlight
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
