'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarBlank, MapPin, ArrowRight, Sparkle, Clock } from '@phosphor-icons/react'

interface Event {
  id: string
  title: string
  date: string
  location: string
  description: string
  images: string[]
}

export default function UpcomingEvent() {
  const [upcomingEvent, setUpcomingEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    fetch('/api/upcoming-event')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          if (data.description) {
            data.description = data.description.replace(/[--]/g, '-')
          }
          setUpcomingEvent(data)
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error loading upcoming event:', err)
        setLoading(false)
      })
  }, [])

  return (
    <section id="upcoming-event" className="py-20 md:py-24 bg-white relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Pure vertical stack, NO generic eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-3">
            Workshop{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">Spotlight</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body">
            Reserve your seat for the next in-person interactive session at the university. No sign-up fees. Ever.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-base border border-divider p-12 text-center text-ink-muted shadow-sm">
            <div className="inline-block w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm">Fetching upcoming event schedule...</p>
          </div>
        ) : upcomingEvent ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl bg-base border border-divider overflow-hidden shadow-[0_15px_40px_rgba(14,30,46,0.06)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Media Asset Left */}
              <div className="lg:col-span-5 relative bg-slate-100 min-h-[260px] lg:min-h-full flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-divider">
                {upcomingEvent.images && upcomingEvent.images.length > 0 ? (
                  <img
                    src={upcomingEvent.images[0]}
                    alt={upcomingEvent.title}
                    className="w-full h-full object-cover min-h-[280px]"
                    loading="lazy"
                  />
                ) : (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-white border border-divider flex items-center justify-center text-accent-dark mx-auto mb-3 shadow-xs">
                      <Sparkle size={32} weight="duotone" />
                    </div>
                    <span className="font-headline font-bold text-lg text-ink-heading">
                      Hands-on Session
                    </span>
                  </div>
                )}
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-divider px-3 py-1 rounded-full text-xs font-semibold text-ink-heading flex items-center gap-2 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span>Next Live Session</span>
                </div>
              </div>

              {/* Event Content Right */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading mb-4">
                    {upcomingEvent.title}
                  </h3>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap gap-2.5 mb-6 text-xs font-medium">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs">
                      <CalendarBlank size={16} className="text-accent-dark" />
                      <span>
                        {new Date(upcomingEvent.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs">
                      <MapPin size={16} className="text-accent-dark" />
                      <span>{upcomingEvent.location}</span>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs">
                      <Clock size={16} className="text-accent-dark" />
                      <span>Free Entry</span>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-ink-body leading-relaxed mb-8 max-w-2xl whitespace-pre-line">
                    {upcomingEvent.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-divider">
                  <a
                    href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-action text-xs font-bold uppercase tracking-wider px-5 py-2.5"
                  >
                    <span>Join CSSC</span>
                    <ArrowRight size={15} weight="bold" />
                  </a>

                  <a
                    href="#events"
                    className="btn-secondary-action text-xs font-semibold px-4 py-2.5"
                  >
                    <span>Explore Events</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="rounded-2xl bg-base border border-divider p-10 text-center shadow-sm">
            <p className="text-lg text-ink-body">
              All currently scheduled workshops have wrapped up. Browse the archive below, or check back - next term's lineup drops soon.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
