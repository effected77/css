'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarBlank, MapPin, ArrowRight, ArrowSquareOut, Sparkle, Clock, Ticket, QrCode } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'
import { isDateUnspecified, isDateTbd } from '@/utils/algiersTime'
import { isVideoMedia } from '@/utils/media'
import { QrCodeModal } from '@/components/QrCodeWithLogo'
import LinkifiedText from './LinkifiedText'

interface EventItem {
  id: string
  title: string
  date: string
  start_time?: string
  duration_days?: number
  location: string
  description: string
  status?: 'upcoming' | 'started' | 'completed' | 'unspecified'
  type?: 'workshop' | 'bootcamp' | 'news' | 'unclassified'
  registration_enabled?: boolean
  registration_type?: 'onsite' | 'external'
  registration_url?: string
  images?: string[]
}

export default function UpcomingEvent() {
  const [upcomingEvents, setUpcomingEvents] = useState<EventItem[]>([])
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(null)
  const [qrModal, setQrModal] = useState<{ open: boolean; url: string; title: string }>({
    open: false,
    url: '',
    title: '',
  })
  const [loading, setLoading] = useState(true)
  const shouldReduceMotion = useReducedMotion()
  const { t, isRTL } = useLanguage()

  const getEventDirectUrl = (id: string) => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://css-club.univ-saida.dz'
    return `${origin}/?event=${id}#upcoming-event`
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const targetId = new URLSearchParams(window.location.search).get('event')
      if (targetId) setHighlightedEventId(targetId)
    }

    fetch('/api/events', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: EventItem[]) => {
        if (Array.isArray(data)) {
          // Filter only upcoming or started events
          const filtered = data.filter(
            (e) => e.status === 'upcoming' || e.status === 'started'
          )
          // Sort chronologically ascending (TBD/unspecified dates placed after scheduled dates)
          filtered.sort((a, b) => {
            const ta = Date.parse(a.date)
            const tb = Date.parse(b.date)
            if (!isNaN(ta) && !isNaN(tb)) return ta - tb
            if (!isNaN(ta)) return -1
            if (!isNaN(tb)) return 1
            return Number(a.id) - Number(b.id)
          })
          setUpcomingEvents(filtered)
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error loading upcoming events:', err)
        setLoading(false)
      })
  }, [])

  // When linked via /?event=<id>#upcoming-event, scroll cleanly to that targeted upcoming event card
  useEffect(() => {
    if (loading || !highlightedEventId) return
    const timer = window.setTimeout(() => {
      const cardEl = document.getElementById(`upcoming-event-card-${highlightedEventId}`)
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      } else {
        const secEl = document.getElementById('upcoming-event')
        secEl?.scrollIntoView({ behavior: 'smooth' })
      }
    }, 150)
    return () => window.clearTimeout(timer)
  }, [loading, highlightedEventId, upcomingEvents.length])

  return (
    <section
      id="upcoming-event"
      className="py-20 md:py-24 bg-white relative border-t border-divider scroll-mt-20 md:scroll-mt-24"
    >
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
        </div>

        {loading ? (
          <div className="rounded-2xl bg-base border border-divider p-12 text-center text-ink-muted shadow-sm">
            <div className="inline-block w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-mono">{t('spotlight.fetching', 'Fetching upcoming event schedule...')}</p>
          </div>
        ) : upcomingEvents.length > 0 ? (
          <div className="space-y-8">
            {upcomingEvents.map((currentEvent, idx) => {
              const isHighlighted = highlightedEventId === String(currentEvent.id)
              const evType = currentEvent.type || 'unclassified'
              return (
              <motion.div
                key={currentEvent.id}
                id={`upcoming-event-card-${currentEvent.id}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className={`rounded-2xl bg-base border overflow-hidden relative transition-shadow ${
                  isHighlighted
                    ? 'border-cyan-500 ring-2 ring-cyan-400/70 shadow-[0_20px_50px_rgba(14,116,144,0.18)]'
                    : 'border-divider shadow-[0_15px_40px_rgba(14,30,46,0.06)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setQrModal({
                      open: true,
                      url: getEventDirectUrl(currentEvent.id),
                      title: currentEvent.title,
                    })
                  }
                  className={`absolute top-4 z-20 p-2.5 rounded-xl bg-white/95 hover:bg-blue-50 backdrop-blur-md text-[#0e3f82] border border-divider hover:border-blue-300 shadow-xs transition-colors cursor-pointer ${
                    isRTL ? 'left-4' : 'right-4'
                  }`}
                  title={t('events.qr_show_upcoming', 'Show upcoming event QR code')}
                  aria-label={t('events.qr_show_upcoming', 'Show upcoming event QR code')}
                >
                  <QrCode size={18} weight="bold" />
                </button>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                  {/* Media Asset Left */}
                  <div className="lg:col-span-5 relative bg-slate-100 min-h-[260px] lg:min-h-full flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-divider">
                    {currentEvent.images?.some((media) => !isVideoMedia(media)) ? (
                      <img
                        src={currentEvent.images.find((media) => !isVideoMedia(media))}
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

                    {/* Status Badge (only shown when started/live) */}
                    {currentEvent.status === 'started' && (
                      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-divider px-3 py-1 rounded-full text-xs font-semibold text-ink-heading flex items-center gap-2 shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        <span className="text-amber-800 font-bold">{t('spotlight.started', 'Started · Live Now')}</span>
                      </div>
                    )}
                  </div>

                  {/* Event Content Right */}
                  <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-2xl sm:text-3xl font-bold font-headline text-ink-heading mb-4 ${isRTL ? 'lg:pl-12' : 'lg:pr-12'}`}>
                        {currentEvent.title}
                      </h3>

                      {/* Metadata Chips with ISO standard */}
                      <div className="flex flex-wrap gap-2.5 mb-6 text-xs font-medium">
                        {evType !== 'unclassified' && (
                          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shadow-xs ${
                            evType === 'bootcamp'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : evType === 'news'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                          }`}>
                            <span>{t(`events.type_${evType}`, evType)}</span>
                          </div>
                        )}

                        {!isDateUnspecified(currentEvent.date) && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-divider text-ink-heading shadow-xs font-mono">
                            <CalendarBlank size={16} className="text-accent-dark" />
                            <span>{isDateTbd(currentEvent.date) ? t('events.tbd', 'TO BE DETERMINED') : currentEvent.date}</span>
                          </div>
                        )}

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
                        <LinkifiedText text={currentEvent.description} />
                      </p>
                    </div>

                    {/* Actions: Register (if open) and Explore Events */}
                    <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-divider">
                      {currentEvent.registration_enabled && (
                        currentEvent.registration_type === 'external' && currentEvent.registration_url ? (
                          <a
                            href={currentEvent.registration_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary-action text-xs font-bold uppercase tracking-wider px-5 py-2.5 flex items-center gap-2 shadow-sm"
                          >
                            <Ticket size={16} weight="bold" />
                            <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                            <ArrowSquareOut size={15} weight="bold" />
                          </a>
                        ) : (
                          <Link
                            href={`/events/${currentEvent.id}/register`}
                            className="btn-primary-action text-xs font-bold uppercase tracking-wider px-5 py-2.5 flex items-center gap-2 shadow-sm"
                          >
                            <Ticket size={16} weight="bold" />
                            <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                            <ArrowRight size={15} weight="bold" />
                          </Link>
                        )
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
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-base border border-divider p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold font-headline text-ink-heading mb-2">
              {t('spotlight.empty_title', 'No currently upcoming event')}
            </h3>
            <p className="text-base text-ink-body mb-5 max-w-xl mx-auto">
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

      <QrCodeModal
        isOpen={qrModal.open}
        onClose={() => setQrModal((prev) => ({ ...prev, open: false }))}
        url={qrModal.url}
        title={qrModal.title}
        subtitle={t('events.qr_scan_upcoming', 'Scan QR code to view this upcoming event')}
      />
    </section>
  )
}
