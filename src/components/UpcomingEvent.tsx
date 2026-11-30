'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarBlank, MapPin, ArrowRight, Sparkle, Clock, ShieldCheck, CheckCircle, Ticket } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'

interface EventItem {
  id: string
  title: string
  date: string
  start_time?: string
  duration_days?: number
  location: string
  description: string
  status?: 'upcoming' | 'started' | 'completed'
  type?: 'workshop' | 'bootcamp' | 'news' | 'unclassified'
  registration_enabled?: boolean
  images?: string[]
}

export default function UpcomingEvent() {
  const [upcomingEvents, setUpcomingEvents] = useState<EventItem[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const shouldReduceMotion = useReducedMotion()
  const { t } = useLanguage()

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data: EventItem[]) => {
        if (Array.isArray(data)) {
          // Filter only upcoming or started events
          const filtered = data.filter(
            (e) => e.status === 'upcoming' || e.status === 'started'
          )
          // Sort chronologically ascending
          filtered.sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
          )
          setUpcomingEvents(filtered)
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error loading upcoming events:', err)
        setLoading(false)
      })
  }, [])

  const currentEvent = upcomingEvents[selectedIndex] || upcomingEvents[0] || null

  return (
    <section id="upcoming-event" className="py-20 md:py-24 bg-white relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-3">
            {t('spotlight.title_part1', 'Workshop & events')}{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">{t('spotlight.title_part2', 'Spotlight')}</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body">
            {t('spotlight.subtitle', 'Reserve your seat for the next in-person interactive session at the university. No sign-up fees. Ever.')}
          </p>

          {/* Multiple Upcoming Events Selector */}
          {upcomingEvents.length > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
              {upcomingEvents.map((ev, idx) => (
                <button
                  key={ev.id}
                  onClick={() => setSelectedIndex(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                    selectedIndex === idx
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{ev.title}</span>
                  <span className="opacity-70 ml-1.5 font-normal">({ev.date})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="rounded-2xl bg-base border border-divider p-12 text-center text-ink-muted shadow-sm">
            <div className="inline-block w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-mono">{t('spotlight.fetching', 'Fetching upcoming event schedule...')}</p>
          </div>
        ) : currentEvent ? (
          <motion.div
            key={currentEvent.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl bg-base border border-divider overflow-hidden shadow-[0_15px_40px_rgba(14,30,46,0.06)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Media Asset Left */}
              <div className="lg:col-span-5 relative bg-slate-100 min-h-[260px] lg:min-h-full flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-divider">
                {currentEvent.images && currentEvent.images.length > 0 ? (
                  <img
                    src={currentEvent.images[0]}
                    alt={currentEvent.title}
                    className="w-full h-full object-cover min-h-[280px]"
                    loading="lazy"
                  />
                ) : (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-white border border-divider flex items-center justify-center text-accent-dark mx-auto mb-3 shadow-xs">
                      <Sparkle size={32} weight="duotone" />
                    </div>
                    <span className="font-headline font-bold text-lg text-ink-heading">
                      {t('spotlight.hands_on', 'Hands-on Session')}
                    </span>
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-divider px-3 py-1 rounded-full text-xs font-semibold text-ink-heading flex items-center gap-2 shadow-xs">
                  {currentEvent.status === 'started' ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-amber-800 font-bold">{t('spotlight.started', 'Started · Live Now')}</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                      <span>{t('spotlight.next_session', 'Next Live Session')}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Event Content Right */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading mb-4">
                    {currentEvent.title}
                  </h3>

                  {/* Metadata Chips with ISO standard */}
                  <div className="flex flex-wrap gap-2.5 mb-6 text-xs font-medium">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shadow-xs ${
                      (currentEvent.type || 'workshop') === 'bootcamp'
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : (currentEvent.type || 'workshop') === 'news'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : (currentEvent.type || 'workshop') === 'workshop'
                        ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      <span>{t(`events.type_${currentEvent.type || 'workshop'}`, currentEvent.type || 'Workshop')}</span>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs font-mono">
                      <CalendarBlank size={16} className="text-accent-dark" />
                      <span>{currentEvent.date}</span>
                    </div>

                    {currentEvent.status === 'upcoming' && currentEvent.start_time && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-50 border border-cyan-200 text-[#0e7490] font-semibold font-mono shadow-xs">
                        <Clock size={16} className="text-[#0e7490]" />
                        <span>{t('spotlight.starts', 'Starts')} {currentEvent.start_time}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs">
                      <MapPin size={16} className="text-accent-dark" />
                      <span>{currentEvent.location || 'Faculty of MIT Rooms'}</span>
                    </div>

                    {Boolean(currentEvent.duration_days && currentEvent.duration_days > 0) && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs font-mono">
                        <span>
                          {currentEvent.duration_days === 1
                            ? t('spotlight.day_session', '1 Day Session')
                            : `${currentEvent.duration_days} ${t('spotlight.days_bootcamp', 'Days Bootcamp')}`}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-ink-body leading-relaxed mb-8 max-w-2xl whitespace-pre-line">
                    {currentEvent.description}
                  </p>
                </div>

                {/* Actions: Register (if open) and Explore Events */}
                <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-divider">
                  {currentEvent.registration_enabled ? (
                    <Link
                      href={`/events/${currentEvent.id}/register`}
                      className="btn-primary-action text-xs font-bold uppercase tracking-wider px-5 py-2.5 flex items-center gap-2 shadow-sm"
                    >
                      <Ticket size={16} weight="bold" />
                      <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                      <ArrowRight size={15} weight="bold" />
                    </Link>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-mono">
                      <span>{t('spotlight.registration_closed', 'Registration Closed')}</span>
                    </div>
                  )}

                  <a
                    href="#events"
                    className="btn-secondary-action text-xs font-semibold px-4 py-2.5"
                  >
                    <span>{t('spotlight.explore_events', 'Explore Events')}</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="rounded-2xl bg-base border border-divider p-10 text-center shadow-sm">
            <p className="text-lg text-ink-body mb-4">
              {t('spotlight.empty_p', "All currently scheduled workshops have wrapped up. Browse the archive below, or check back - next term's lineup drops soon.")}
            </p>
            <a
              href="#events"
              className="btn-secondary-action text-xs font-semibold px-4 py-2.5 inline-block"
            >
              <span>{t('spotlight.explore_archive', 'Explore Events Archive')}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
