'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  CalendarBlank,
  MapPin,
  Clock,
  ArrowLeft,
  CircleNotch,
  ArrowRight,
  ArrowSquareOut,
  FolderOpen,
  Ticket,
} from '@phosphor-icons/react'
import ImageCarousel from '@/components/ImageCarousel'
import LinkifiedText from '@/components/LinkifiedText'
import { QrCodeWithLogo, QrCodeModal } from '@/components/QrCodeWithLogo'
import { useLanguage } from '@/context/LanguageContext'
import { isDateUnspecified, isDateTbd } from '@/utils/algiersTime'

interface Event {
  id: string
  title: string
  date: string
  start_time?: string
  duration_days: number
  location: string
  description: string
  folder: string
  images: string[]
  type?: 'workshop' | 'bootcamp' | 'news' | 'unclassified'
  status?: 'upcoming' | 'started' | 'completed' | 'unspecified'
  registration_enabled?: boolean
  registration_type?: 'onsite' | 'external'
  registration_url?: string
}

export default function EventDetailPage() {
  const { id } = useParams()
  const eventId = Array.isArray(id) ? id[0] : id

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [relatedEvents, setRelatedEvents] = useState<Event[]>([])
  const [relatedPage, setRelatedPage] = useState(0)
  const [qrOpen, setQrOpen] = useState(false)
  const [pageUrl, setPageUrl] = useState('')
  const shouldReduceMotion = useReducedMotion()
  const { t, language } = useLanguage()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPageUrl(window.location.href)
    }
  }, [eventId])

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const response = await fetch(`/api/events/${eventId}`, { cache: 'no-store' })

        if (!response.ok) {
          throw new Error('Event not found')
        }

        const eventData = await response.json()
        if (eventData.description) {
          eventData.description = eventData.description.replace(/[--]/g, '-')
        }
        setEvent(eventData)
        setLoading(false)
      } catch (err) {
        console.error('Error fetching event:', err)
        setError('Failed to load event details')
        setLoading(false)
      }
    }

    const fetchOtherEvents = async () => {
      try {
        const response = await fetch('/api/events', { cache: 'no-store' })
        if (!response.ok) {
          throw new Error('Failed to load events')
        }

        const data = await response.json()
        if (Array.isArray(data)) {
          const filtered = data
            .filter((ev: any) => String(ev.id) !== eventId)
            .map((ev: any) => ({
              ...ev,
              description: ev.description ? ev.description.replace(/[--]/g, '-') : '',
            }))
            // Show latest events first (scheduled newest dates first, then TBD/unspecified by newest ID)
            .sort((a: Event, b: Event) => {
              const ta = Date.parse(a.date)
              const tb = Date.parse(b.date)
              if (!isNaN(ta) && !isNaN(tb) && ta !== tb) return tb - ta
              if (!isNaN(tb) && isNaN(ta)) return 1
              if (!isNaN(ta) && isNaN(tb)) return -1
              return (Number(b.id) || 0) - (Number(a.id) || 0)
            })
          setRelatedEvents(filtered)
          setRelatedPage(0)
        }
      } catch (err) {
        console.error('Error fetching related events:', err)
      }
    }

    if (eventId) {
      fetchEventDetails()
      fetchOtherEvents()
    }
  }, [eventId])

  const formatDate = (dateString: string) => {
    if (isDateUnspecified(dateString)) return ''
    if (isDateTbd(dateString)) return t('events.tbd', 'TO BE DETERMINED')
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return dateString
    const locale = language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-US'
    return d.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const pageSize = 3
  const totalPages = Math.max(1, Math.ceil(relatedEvents.length / pageSize))
  const safePage = Math.min(relatedPage, totalPages - 1)
  const visibleRelated = relatedEvents.slice(safePage * pageSize, safePage * pageSize + pageSize)

  if (loading) {
    return (
      <main className="pt-28 pb-20 min-h-screen bg-base flex flex-col items-center justify-center">
        <CircleNotch size={36} className="animate-spin text-accent-dark mb-3" />
        <p className="text-sm text-ink-muted">{t('events.loading_session', 'Loading curriculum session...')}</p>
      </main>
    )
  }

  if (error || !event) {
    return (
      <main className="pt-28 pb-20 min-h-screen bg-base">
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl font-bold font-headline text-ink-heading mb-4">
            {t('events.not_found', 'Event Not Found')}
          </h1>
          <p className="text-ink-body mb-8">
            {error || t('events.not_found_desc', 'The requested event record does not exist in the curriculum database.')}
          </p>
          <Link href="/#events" className="btn-primary-action">
            <ArrowLeft size={16} weight="bold" />
            <span>{t('events.return_curriculum', 'Return to Curriculum')}</span>
          </Link>
        </div>
      </main>
    )
  }

  const showTypeTag = event.type && event.type !== 'unclassified'
  const showStatusTag = event.status && event.status !== 'unspecified'

  return (
    <main className="pt-24 pb-20 min-h-screen bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / Back Link */}
        <div className="mb-8">
          <Link
            href="/#events"
            className="inline-flex items-center gap-2 text-xs font-semibold text-ink-heading hover:text-accent-dark bg-white border border-divider px-3.5 py-2 rounded-lg transition-colors shadow-xs"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>{t('events.back_all', 'Back to All Events')}</span>
          </Link>
        </div>

        {/* Hero Section */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl bg-white border border-divider p-6 sm:p-10 mb-10 shadow-[0_15px_40px_rgba(14,30,46,0.06)]"
        >
          {/* Top Header Grid: Info Left + QR Top Right */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-4">
                <div className="inline-block bg-accent/20 border border-accent/40 text-ink-heading font-semibold text-xs rounded-full py-1 px-3">
                  {t('events.badge_record', 'Curriculum Record')}
                </div>

                {showTypeTag && (
                  <span className={`inline-block font-semibold text-xs rounded-full py-1 px-3 border uppercase font-mono ${
                    event.type === 'bootcamp'
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : event.type === 'news'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                  }`}>
                    {t(`events.type_${event.type}`, event.type || '')}
                  </span>
                )}

                {showStatusTag && (
                  <span className={`inline-flex items-center gap-1.5 font-mono font-bold text-xs rounded-full py-1 px-3 border ${
                    event.status === 'started'
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : event.status === 'upcoming'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {event.status === 'started' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    )}
                    <span className="capitalize">
                      {event.status === 'started'
                        ? t('events.started_badge', 'Started · Live Now')
                        : event.status === 'upcoming'
                        ? t('events.upcoming_badge', 'Upcoming')
                        : t('events.completed_badge', 'Completed')}
                    </span>
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-6">
                {event.title}
              </h1>

              {/* Metadata Cards */}
              <div className="flex flex-wrap gap-3">
                {!isDateUnspecified(event.date) && (
                  <div className="flex items-center gap-2.5 bg-base border border-divider px-4 py-2.5 rounded-xl font-medium">
                    <CalendarBlank size={18} className="text-accent-dark" />
                    <div>
                      <span className="text-[10px] uppercase text-ink-muted block leading-none font-semibold">{t('events.date_label', 'Date')}</span>
                      <span className="text-xs font-semibold text-ink-heading leading-tight">
                        {formatDate(event.date)}
                      </span>
                    </div>
                  </div>
                )}

                {event.status === 'upcoming' && event.start_time && (
                  <div className="flex items-center gap-2.5 bg-cyan-50/70 border border-cyan-200 px-4 py-2.5 rounded-xl font-medium">
                    <Clock size={18} className="text-[#0e7490]" />
                    <div>
                      <span className="text-[10px] uppercase text-[#0e7490] block leading-none font-semibold">{t('events.starts_at', 'Starts')}</span>
                      <span className="text-xs font-semibold text-[#0e7490] leading-tight font-mono">
                        {event.start_time}
                      </span>
                    </div>
                  </div>
                )}

                {Boolean(event.duration_days && event.duration_days > 0) && (
                  <div className="flex items-center gap-2.5 bg-base border border-divider px-4 py-2.5 rounded-xl font-medium">
                    <Clock size={18} className="text-accent-dark" />
                    <div>
                      <span className="text-[10px] uppercase text-ink-muted block leading-none font-semibold">{t('events.duration_label', 'Duration')}</span>
                      <span className="text-xs font-semibold text-ink-heading leading-tight">
                        {event.duration_days}{' '}
                        {event.duration_days === 1
                          ? t('events.day_session', 'Day Session')
                          : t('events.days_bootcamp', 'Days Bootcamp')}
                      </span>
                    </div>
                  </div>
                )}

                {event.location && (
                  <div className="flex items-center gap-2.5 bg-base border border-divider px-4 py-2.5 rounded-xl font-medium">
                    <MapPin size={18} className="text-accent-dark" />
                    <div>
                      <span className="text-[10px] uppercase text-ink-muted block leading-none font-semibold">{t('events.location', 'Location')}</span>
                      <span className="text-xs font-semibold text-ink-heading leading-tight">
                        {event.location}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {event.registration_enabled && (
                <div className="mt-5">
                  {event.registration_type === 'external' && event.registration_url ? (
                    <a
                      href={event.registration_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary-action inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-5 py-2.5"
                    >
                      <Ticket size={16} weight="bold" />
                      <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                      <ArrowSquareOut size={15} weight="bold" />
                    </a>
                  ) : (
                    <Link
                      href={`/events/${event.id}/register`}
                      className="btn-primary-action inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-5 py-2.5"
                    >
                      <Ticket size={16} weight="bold" />
                      <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                      <ArrowRight size={15} weight="bold" />
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Top-Right QR Code directly inside main event container */}
            {pageUrl && (
              <div className="shrink-0 flex flex-col items-center self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="group cursor-pointer rounded-2xl transition-transform hover:scale-[1.03] focus:outline-none"
                  title={t('events.qr_click_enlarge', 'Click to enlarge QR code')}
                  aria-label={t('events.qr_click_enlarge', 'Click to enlarge QR code')}
                >
                  <QrCodeWithLogo
                    url={pageUrl}
                    size={120}
                    filename={`event-${event.id}-qr.png`}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-slate-50 rounded-xl border border-divider p-6 mb-8 shadow-xs">
            <h2 className="text-xs uppercase tracking-wider text-ink-heading font-bold mb-3">
              {t('events.about_session', 'About This Session')}
            </h2>
            <div className="space-y-4">
              {event.description.split('\n\n').map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line"
                  style={{ color: '#334155' }}
                >
                  <LinkifiedText text={paragraph} />
                </p>
              ))}
            </div>
          </div>

          {/* Gallery */}
          {event.images && event.images.length > 0 && (
            <div>
              <h2 className="text-xs uppercase tracking-wider text-ink-heading font-bold mb-4 flex items-center gap-2">
                <FolderOpen size={16} />
                <span>{t('events.session_photos', 'Session Photos')} ({event.images.length})</span>
              </h2>
              <ImageCarousel images={event.images} />
            </div>
          )}
        </motion.div>

        {/* Related Events Section (Latest First + Arrow Pagination) */}
        {relatedEvents.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-headline text-ink-heading">
                  {t('events.other_events', 'Other Curriculum Events')}
                </h2>
                <p className="text-xs font-mono text-ink-muted mt-0.5">
                  {t('events.showing_latest', 'Showing latest sessions')} ({safePage + 1} / {totalPages})
                </p>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRelatedPage((p) => (p > 0 ? p - 1 : totalPages - 1))}
                    className="w-10 h-10 rounded-xl bg-white hover:bg-slate-50 border border-divider text-ink-heading hover:text-accent-dark flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                    aria-label={t('events.prev', 'Previous')}
                    title={t('events.prev', 'Previous')}
                  >
                    <ArrowLeft size={16} weight="bold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRelatedPage((p) => (p < totalPages - 1 ? p + 1 : 0))}
                    className="w-10 h-10 rounded-xl bg-white hover:bg-slate-50 border border-divider text-ink-heading hover:text-accent-dark flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                    aria-label={t('events.next', 'Next')}
                    title={t('events.next', 'Next')}
                  >
                    <ArrowRight size={16} weight="bold" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {visibleRelated.map((item) => (
                <Link
                  key={item.id}
                  href={`/events/${item.id}`}
                  className="rounded-xl bg-white border border-divider p-5 flex flex-col justify-between hover:border-slate-400 hover:shadow-md transition-all group shadow-xs"
                >
                  <div>
                    {!isDateUnspecified(item.date) && (
                      <div className="text-[11px] font-semibold text-accent-dark mb-2">
                        {formatDate(item.date)}
                      </div>
                    )}
                    <h3 className="text-base font-bold font-headline text-ink-heading group-hover:text-accent-dark transition-colors mb-2 line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-ink-body line-clamp-2 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center text-xs text-ink-heading font-semibold gap-1 group-hover:translate-x-1 transition-transform">
                    <span>{t('events.view_record', 'View Record')}</span>
                    <ArrowRight size={13} weight="bold" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <QrCodeModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        url={pageUrl}
        title={event.title}
        subtitle={t('events.qr_scan_page', 'Scan QR code to view this event page')}
      />
    </main>
  )
}
