'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { CaretLeft, CaretRight, Quotes } from '@phosphor-icons/react'

interface Testimonial {
  id: number
  quote: string
  role: string
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    quote: 'Thank you for the course, and thank you for your efforts. It was truly special and hands-on.',
    role: 'Workshop Participant',
  },
  {
    id: 2,
    quote: "I truly enjoyed the experience - it was incredible. We're already waiting for the next bootcamp.",
    role: 'CS Undergrad Attendee',
  },
  {
    id: 3,
    quote: "The best thing I've ever joined. I picked up more practical knowledge in three days than in a full semester.",
    role: 'Bootcamp Graduate',
  },
  {
    id: 4,
    quote: 'The guidance was clear and the peer mentors were genuinely supportive. Already counting down to next term.',
    role: 'Frontend Lab Attendee',
  },
  {
    id: 5,
    quote: 'A hands-on coding experience that finally demystified Linux and system-level development for me.',
    role: 'Linux Session Participant',
  },
]

export default function TestimonialsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [isAutoplay, setIsAutoplay] = useState(true)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!isAutoplay) return

    const interval = setInterval(() => {
      nextSlide()
    }, 6000)

    return () => clearInterval(interval)
  }, [currentIndex, isAutoplay])

  const nextSlide = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevSlide = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.35,
        ease: [0.16, 1, 0.3, 1],
      },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -80 : 80,
      opacity: 0,
      transition: {
        duration: 0.25,
        ease: 'easeInOut',
      },
    }),
  }

  return (
    <section id="testimonials" className="py-20 md:py-24 bg-base relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Pure vertical stack, NO generic eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            Participant{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">Voices</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body leading-relaxed">
            Direct feedback from students who showed up, wrote code, and walked away with new skills.
          </p>
        </div>

        {/* Carousel Container */}
        <div
          className="max-w-3xl mx-auto relative"
          onMouseEnter={() => setIsAutoplay(false)}
          onMouseLeave={() => setIsAutoplay(true)}
        >
          <div className="overflow-hidden relative min-h-[220px] sm:min-h-[190px] flex items-center">
            <AnimatePresence custom={direction} initial={false} mode="wait">
              <motion.div
                key={currentIndex}
                custom={direction}
                variants={shouldReduceMotion ? undefined : slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="w-full"
              >
                <div className="rounded-2xl bg-white border border-divider p-8 sm:p-10 text-center relative shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-base border border-divider flex items-center justify-center text-accent-dark mx-auto mb-6 shadow-xs">
                    <Quotes size={24} weight="duotone" />
                  </div>

                  {/* Body quote clamped to max 3 lines per rule */}
                  <p className="text-lg sm:text-xl text-ink-heading font-medium leading-relaxed max-w-2xl mx-auto mb-5 italic">
                    "{testimonials[currentIndex].quote}"
                  </p>

                  <div className="text-xs text-accent-dark font-bold tracking-wider uppercase">
                    {testimonials[currentIndex].role}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls and Indicators */}
          <div className="flex items-center justify-between mt-6 px-2">
            <button
              onClick={prevSlide}
              className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-divider text-ink-heading shadow-xs transition-colors"
              aria-label="Previous testimonial"
            >
              <CaretLeft size={18} weight="bold" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDirection(idx > currentIndex ? 1 : -1)
                    setCurrentIndex(idx)
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentIndex ? 'w-6 bg-navy' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                  aria-label={`Jump to review ${idx + 1}`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-divider text-ink-heading shadow-xs transition-colors"
              aria-label="Next testimonial"
            >
              <CaretRight size={18} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
