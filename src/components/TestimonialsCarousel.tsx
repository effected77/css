'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'

interface Testimonial {
  id: number
  name: string
  role: string
  quote: string
  initials: string
  gradient: string
}

export default function TestimonialsCarousel() {
  const { t } = useLanguage()

  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Mohamed A.',
      role: t('testimonials.item1_role', 'Workshop Participant'),
      quote: t('testimonials.item1_quote', 'Thank you for the course, and thank you for your efforts. It was truly special and hands-on.'),
      initials: 'MA',
      gradient: 'from-blue-600 to-indigo-700',
    },
    {
      id: 2,
      name: 'Amina K.',
      role: t('testimonials.item2_role', 'CS Undergrad Attendee'),
      quote: t('testimonials.item2_quote', "I truly enjoyed the experience - it was incredible. We're already waiting for the next bootcamp."),
      initials: 'AK',
      gradient: 'from-teal-600 to-emerald-700',
    },
    {
      id: 3,
      name: 'Yacine B.',
      role: t('testimonials.item3_role', 'Bootcamp Graduate'),
      quote: t('testimonials.item3_quote', "The best thing I've ever joined. I picked up more practical knowledge in three days than in a full semester."),
      initials: 'YB',
      gradient: 'from-amber-600 to-orange-700',
    },
    {
      id: 4,
      name: 'Sarah M.',
      role: t('testimonials.item4_role', 'Frontend Lab Attendee'),
      quote: t('testimonials.item4_quote', 'The guidance was clear and the peer mentors were genuinely supportive. Already counting down to next term.'),
      initials: 'SM',
      gradient: 'from-cyan-600 to-blue-700',
    },
    {
      id: 5,
      name: 'Walid T.',
      role: t('testimonials.item5_role', 'Linux Session Participant'),
      quote: t('testimonials.item5_quote', 'A hands-on coding experience that finally demystified Linux and system-level development for me.'),
      initials: 'WT',
      gradient: 'from-purple-600 to-violet-800',
    },
  ]
  const trackRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const [scrollProgress, setScrollProgress] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  const updateScrollState = useCallback(() => {
    const el = trackRef.current
    if (!el) return

    const { scrollLeft, scrollWidth, clientWidth } = el
    const maxScroll = scrollWidth - clientWidth

    setCanScrollLeft(scrollLeft > 6)
    setCanScrollRight(scrollLeft < maxScroll - 6)

    const progress = maxScroll > 0 ? Math.min(Math.max(scrollLeft / maxScroll, 0), 1) : 0
    setScrollProgress(progress)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    updateScrollState()
    window.addEventListener('resize', updateScrollState)
    return () => window.removeEventListener('resize', updateScrollState)
  }, [updateScrollState])

  const scroll = (direction: 'left' | 'right') => {
    const el = trackRef.current
    if (!el) return

    const firstCard = el.querySelector<HTMLElement>('[data-testimonial-card]')
    const cardWidth = firstCard?.offsetWidth ?? 360
    const gap = 24
    const scrollAmount = cardWidth + gap

    el.scrollBy({
      left: direction === 'right' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    })
  }

  return (
    <section
      id="testimonials"
      className="py-20 md:py-28 bg-white relative border-t border-slate-200/80 scroll-mt-20 md:scroll-mt-24 overflow-x-clip"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Participant Voices (copy.md) */}
        <div className="text-center max-w-3xl mx-auto mb-14 md:mb-18">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline tracking-tight mb-4"
            style={{ color: '#0e1e2e' }}
          >
            {t('testimonials.title_part1', 'Participant')}{' '}
            <span className="relative inline-block" style={{ color: '#0e1e2e' }}>
              <span>{t('testimonials.title_part2', 'Voices')}</span>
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
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto"
          >
            {t('testimonials.subtitle', 'Direct feedback from students who showed up, wrote code, and walked away with new skills.')}
          </motion.p>
        </div>

        {/* 2-Column Layout: Left Sidebar + Right Horizontal Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* ================= LEFT SIDEBAR ================= */}
          <div className="lg:col-span-4 flex flex-col justify-between lg:min-h-[290px]">
            <div>
              {/* Decorative Large Quotation Mark */}
              <div className="mb-4 sm:mb-6 text-slate-400 select-none pointer-events-none">
                <svg
                  width="48"
                  height="36"
                  viewBox="0 0 48 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="fill-current"
                >
                  <path d="M 0 22 C 0 9, 8 0, 19 0 V 7 C 12.5 7, 8.5 11.5, 8.5 18 H 19 V 36 H 0 V 22 Z" />
                  <path d="M 27 22 C 27 9, 35 0, 46 0 V 7 C 39.5 7, 35.5 11.5, 35.5 18 H 46 V 36 H 27 V 22 Z" />
                </svg>
              </div>

              {/* Subheading */}
              <h3
                className="text-2xl sm:text-3xl lg:text-[34px] font-bold font-headline tracking-tight leading-snug mb-8 whitespace-pre-line"
                style={{ color: '#0e1e2e' }}
              >
                {t('testimonials.saying_heading', 'What our\nparticipants are\nsaying')}
              </h3>
            </div>

            {/* Carousel Navigation Controls: Arrow + Progress Line + Arrow */}
            <div className="flex items-center gap-4 pt-2">
              {/* Previous Button */}
              <button
                type="button"
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                aria-label="Previous testimonials"
                style={{ color: canScrollLeft ? '#0e1e2e' : '#cbd5e1' }}
                className={`p-2.5 rounded-full transition-all duration-200 ${
                  canScrollLeft
                    ? 'hover:bg-slate-200/70 active:scale-95 cursor-pointer'
                    : 'cursor-not-allowed opacity-40'
                }`}
              >
                <ArrowLeft size={20} weight="bold" />
              </button>

              {/* Horizontal Progress Track */}
              <div className="w-24 sm:w-28 h-[2px] bg-slate-200 rounded-full relative overflow-hidden">
                <motion.div
                  className="h-full rounded-full absolute top-0"
                  style={{
                    backgroundColor: '#0e1e2e',
                    width: '32px',
                    left: `${scrollProgress * 70}%`,
                  }}
                  transition={{ duration: 0.15 }}
                />
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                aria-label="Next testimonials"
                style={{ color: canScrollRight ? '#0e1e2e' : '#cbd5e1' }}
                className={`p-2.5 rounded-full transition-all duration-200 ${
                  canScrollRight
                    ? 'hover:bg-slate-200/70 active:scale-95 cursor-pointer'
                    : 'cursor-not-allowed opacity-40'
                }`}
              >
                <ArrowRight size={20} weight="bold" />
              </button>
            </div>
          </div>

          {/* ================= RIGHT CAROUSEL TRACK ================= */}
          <div className="lg:col-span-8 overflow-hidden relative">
            <div
              ref={trackRef}
              onScroll={updateScrollState}
              className="flex gap-6 overflow-x-auto scroll-smooth pb-8 pt-2 px-1 -mx-1"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                scrollSnapType: 'x mandatory',
              }}
            >
              {testimonials.map((item) => (
                <div
                  key={item.id}
                  data-testimonial-card
                  className="w-[305px] sm:w-[350px] lg:w-[370px] flex-shrink-0 flex flex-col"
                  style={{ scrollSnapAlign: 'start' }}
                >
                  {/* White Speech Bubble Card matching exact reference shape (Corner Tail) */}
                  <div className="relative bg-white rounded-3xl rounded-bl-none border border-slate-200/90 p-7 sm:p-8 shadow-xs flex flex-col justify-between min-h-[195px] sm:min-h-[210px]">
                    <p
                      className="text-[15px] sm:text-[16px] leading-relaxed font-normal"
                      style={{ color: '#0e1e2e' }}
                    >
                      &ldquo;{item.quote}&rdquo;
                    </p>

                    {/* Speech Bubble Tail - Integrated seamlessly into the bottom-left corner */}
                    <div className="absolute -bottom-[21px] left-[-1px] w-[36px] h-[22px] pointer-events-none z-10">
                      {/* 2px white mask covering the corner bottom border */}
                      <div className="absolute -top-[2px] left-[1px] w-[32px] h-[3px] bg-white z-10" />
                      <svg
                        width="36"
                        height="22"
                        viewBox="0 0 36 22"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="relative z-10"
                      >
                        <path
                          d="M 1 0 L 1 20 L 33 0 Z"
                          fill="#ffffff"
                        />
                        <line
                          x1="1"
                          y1="0"
                          x2="1"
                          y2="20"
                          stroke="#e2e8f0"
                          strokeWidth="1.5"
                        />
                        <line
                          x1="1"
                          y1="20"
                          x2="33"
                          y2="0"
                          stroke="#e2e8f0"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Two-Line Participant Info: Avatar on Left, Name & Role on the RIGHT */}
                  <div className="mt-8 flex items-center gap-3.5 pl-1">
                    {/* Circular Avatar Badge (the little avatar) */}
                    <div
                      className={`w-11 h-11 rounded-full bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center font-bold font-headline text-sm shadow-xs flex-shrink-0 border-2 border-white`}
                    >
                      {item.initials}
                    </div>

                    {/* Participant Text on the RIGHT of the avatar */}
                    <div className="flex flex-col justify-center">
                      <h4
                        className="font-bold text-[15px] sm:text-base tracking-tight font-headline"
                        style={{ color: '#0e1e2e' }}
                      >
                        {item.name}
                      </h4>
                      <p
                        className="text-xs sm:text-sm font-medium mt-0.5"
                        style={{ color: '#64748b' }}
                      >
                        {item.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
