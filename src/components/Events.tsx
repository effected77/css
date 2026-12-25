'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  CalendarBlank,
  MapPin,
  Clock,
  X,
  ArrowSquareOut,
  Sparkle,
  Terminal,
  CaretLeft,
  CaretRight,
  ArrowRight,
  GraduationCap,
  BookOpen,
  QrCode,
  Ticket,
} from '@phosphor-icons/react'
import ImageCarousel from './ImageCarousel'
import LinkifiedText from './LinkifiedText'
import { QrCodeModal } from '@/components/QrCodeWithLogo'
import { useLanguage } from '@/context/LanguageContext'
import { isDateUnspecified, isDateTbd } from '@/utils/algiersTime'
import { isVideoMedia } from '@/utils/media'

interface Event {
  id: string
  title: string
  date: string
  start_time?: string
  duration_days?: number
  location: string
  description: string
  images: string[]
  status?: 'upcoming' | 'started' | 'completed' | 'unspecified'
  type?: 'workshop' | 'bootcamp' | 'news' | 'unclassified'
  registration_enabled?: boolean
  registration_type?: 'onsite' | 'external'
  registration_url?: string
}

export default function Events() {
  const [events, setEvents] = useState<Event[]>([])
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [qrModal, setQrModal] = useState<{ open: boolean; url: string; title: string }>({
    open: false,
    url: '',
    title: '',
  })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'workshops' | 'bootcamps' | 'news' | 'unclassified'>('all')
  const [windowWidth, setWindowWidth] = useState<number>(1200)
  const timelineRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const { t, language, isRTL } = useLanguage()

  useEffect(() => {
    // Track window width for fluid responsive carousel geometry
    const handleResize = () => setWindowWidth(window.innerWidth)
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const cleanEvents = data
            .map((ev: Event, originalIndex: number) => ({
              event: {
                ...ev,
                description: ev.description ? ev.description.replace(/[--]/g, '-') : '',
              },
              originalIndex,
            }))
            .sort((a, b) => {
              const getDateValue = (event: Event) => {
                if (!event.date || isDateUnspecified(event.date) || isDateTbd(event.date)) return null
                const dateValue = Date.parse(event.date)
                return Number.isFinite(dateValue) ? dateValue : null
              }
              const aDate = getDateValue(a.event)
              const bDate = getDateValue(b.event)
              if (aDate !== null && bDate !== null) return aDate - bDate
              if (aDate !== null) return -1
              if (bDate !== null) return 1
              // API order follows creation order, so the newest undated/TBD entry remains last.
              return a.originalIndex - b.originalIndex
            })
            .map(({ event }) => event)
          setEvents(cleanEvents)
          // Open on the latest dated event; put undated/TBD events after dated ones in the carousel.
          if (cleanEvents.length > 0) {
            let latestDatedIndex = -1
            cleanEvents.forEach((event, index) => {
              if (event.date && !isDateUnspecified(event.date) && !isDateTbd(event.date) && Number.isFinite(Date.parse(event.date))) {
                latestDatedIndex = index
              }
            })
            setActiveIndex(latestDatedIndex >= 0 ? latestDatedIndex : cleanEvents.length - 1)
          }
          // If linked via /?archive=<id>#events, select that event, open its popup modal, and scroll to #events
          if (typeof window !== 'undefined') {
            const archiveId = new URLSearchParams(window.location.search).get('archive')
            if (archiveId) {
              const targetIdx = cleanEvents.findIndex(
                (ev: Event) => String(ev.id) === String(archiveId)
              )
              if (targetIdx !== -1) {
                setFilter('all')
                setActiveIndex(targetIdx)
                setSelectedEvent(cleanEvents[targetIdx])
                window.setTimeout(() => {
                  document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })
                }, 150)
              }
            }
          }
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error loading events:', err)
        setLoading(false)
      })
  }, [])

  // Auto-scroll timeline to active item on mobile/small screens without bubbling scroll to ancestors
  useEffect(() => {
    if (timelineRef.current) {
      const activeEl = timelineRef.current.querySelector('[data-active="true"]') as HTMLElement
      if (activeEl) {
        const container = timelineRef.current
        const scrollLeft =
          activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2
        container.scrollTo({ left: scrollLeft, behavior: 'smooth' })
      }
    }
  }, [activeIndex])

  const getEventType = (ev: Event): 'workshop' | 'bootcamp' | 'news' | 'unclassified' => {
    if (ev.type) return ev.type
    const lower = ev.title.toLowerCase()
    if (lower.includes('bootcamp')) return 'bootcamp'
    if (lower.includes('workshop') || lower.includes('session') || lower.includes('day') || lower.includes('installation') || lower.includes('c language')) return 'workshop'
    return 'unclassified'
  }

  const matchesFilter = (
    ev: Event,
    targetFilter: 'all' | 'workshops' | 'bootcamps' | 'news' | 'unclassified'
  ) => {
    if (targetFilter === 'all') return true
    const evType = getEventType(ev)
    if (targetFilter === 'workshops') return evType === 'workshop'
    if (targetFilter === 'bootcamps') return evType === 'bootcamp'
    if (targetFilter === 'news') return evType === 'news'
    if (targetFilter === 'unclassified') return evType === 'unclassified'
    return true
  }

  const getLatestEventIndex = (list: Event[]) => {
    if (list.length === 0) return 0
    let latestDatedIndex = -1
    list.forEach((event, index) => {
      if (
        event.date &&
        !isDateUnspecified(event.date) &&
        !isDateTbd(event.date) &&
        Number.isFinite(Date.parse(event.date))
      ) {
        latestDatedIndex = index
      }
    })
    return latestDatedIndex >= 0 ? latestDatedIndex : list.length - 1
  }

  const handleSelectFilter = (
    nextFilter: 'all' | 'workshops' | 'bootcamps' | 'news' | 'unclassified'
  ) => {
    setFilter(nextFilter)
    const nextList = events.filter((ev) => matchesFilter(ev, nextFilter))
    setActiveIndex(getLatestEventIndex(nextList))
  }

  // Filter events
  const filteredEvents = events.filter((ev) => matchesFilter(ev, filter))

  // Keep active index within bounds of filtered list
  const currentEvents = filteredEvents
  const safeActiveIndex =
    currentEvents.length > 0 ? Math.min(Math.max(0, activeIndex), currentEvents.length - 1) : 0
  const currentEvent = currentEvents.length > 0 ? currentEvents[safeActiveIndex] : null

  const nextEvent = () => {
    if (currentEvents.length <= 1) return
    setActiveIndex((prev) => (prev < currentEvents.length - 1 ? prev + 1 : 0))
  }

  const prevEvent = () => {
    if (currentEvents.length <= 1) return
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : currentEvents.length - 1))
  }

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedEvent) return
      if (e.key === 'ArrowLeft') prevEvent()
      if (e.key === 'ArrowRight') nextEvent()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [safeActiveIndex, currentEvents.length, selectedEvent])

  const getDayNumber = (dateString: string) => {
    if (isDateUnspecified(dateString)) return '••'
    if (isDateTbd(dateString)) return 'TBD'
    const parts = dateString.split('-')
    if (parts.length >= 3) return parts[2]
    const d = new Date(dateString)
    return isNaN(d.getTime()) ? '••' : String(d.getDate()).padStart(2, '0')
  }

  const formatPillDate = (dateString: string) => {
    if (isDateUnspecified(dateString)) return t('events.date_unspecified_pill', 'CSSC Event')
    if (isDateTbd(dateString)) return t('events.tbd', 'TO BE DETERMINED')
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return dateString
    const locale = language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-US'
    const day = String(d.getDate()).padStart(2, '0')
    const month = d.toLocaleDateString(locale, { month: 'short' })
    const year = d.getFullYear()
    return `${day} ${month} ${year}`
  }

  const formatFullDate = (dateString: string) => {
    if (isDateUnspecified(dateString)) return ''
    if (isDateTbd(dateString)) return t('events.tbd', 'TO BE DETERMINED')
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return dateString
    const locale = language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-US'
    return d.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  // Calculate card transforms for 3D-like scale carousel based on viewport
  const getCardStyle = (index: number) => {
    const distance = index - safeActiveIndex
    const isMobile = windowWidth < 640
    const isTablet = windowWidth >= 640 && windowWidth < 1024

    if (distance === 0) {
      return {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        zIndex: 30,
        pointerEvents: 'auto' as const,
      }
    }

    if (isMobile) {
      // Mobile spacing
      if (distance === 1) {
        return {
          x: 230,
          y: 12,
          scale: 0.82,
          opacity: 0.45,
          zIndex: 20,
          pointerEvents: 'auto' as const,
        }
      } else if (distance === -1) {
        return {
          x: -230,
          y: 12,
          scale: 0.82,
          opacity: 0.45,
          zIndex: 20,
          pointerEvents: 'auto' as const,
        }
      } else {
        return {
          x: distance > 0 ? 450 : -450,
          y: 24,
          scale: 0.65,
          opacity: 0,
          zIndex: 0,
          pointerEvents: 'none' as const,
        }
      }
    }

    if (isTablet) {
      // Tablet spacing
      if (distance === 1) {
        return {
          x: 290,
          y: 14,
          scale: 0.85,
          opacity: 0.75,
          zIndex: 20,
          pointerEvents: 'auto' as const,
        }
      } else if (distance === -1) {
        return {
          x: -290,
          y: 14,
          scale: 0.85,
          opacity: 0.75,
          zIndex: 20,
          pointerEvents: 'auto' as const,
        }
      } else if (distance === 2) {
        return {
          x: 520,
          y: 28,
          scale: 0.7,
          opacity: 0.3,
          zIndex: 10,
          pointerEvents: 'auto' as const,
        }
      } else if (distance === -2) {
        return {
          x: -520,
          y: 28,
          scale: 0.7,
          opacity: 0.3,
          zIndex: 10,
          pointerEvents: 'auto' as const,
        }
      } else {
        return {
          x: distance > 0 ? 750 : -750,
          y: 40,
          scale: 0.6,
          opacity: 0,
          zIndex: 0,
          pointerEvents: 'none' as const,
        }
      }
    }

    // Desktop (1024px+)
    if (distance === 1) {
      return {
        x: 340,
        y: 14,
        scale: 0.87,
        opacity: 0.85,
        zIndex: 20,
        pointerEvents: 'auto' as const,
      }
    } else if (distance === -1) {
      return {
        x: -340,
        y: 14,
        scale: 0.87,
        opacity: 0.85,
        zIndex: 20,
        pointerEvents: 'auto' as const,
      }
    } else if (distance === 2) {
      return {
        x: 620,
        y: 28,
        scale: 0.74,
        opacity: 0.55,
        zIndex: 10,
        pointerEvents: 'auto' as const,
      }
    } else if (distance === -2) {
      return {
        x: -620,
        y: 28,
        scale: 0.74,
        opacity: 0.55,
        zIndex: 10,
        pointerEvents: 'auto' as const,
      }
    } else {
      return {
        x: distance > 0 ? 880 : -880,
        y: 40,
        scale: 0.6,
        opacity: 0,
        zIndex: 0,
        pointerEvents: 'none' as const,
      }
    }
  }

  return (
    <section
      id="events"
      className="py-20 md:py-28 bg-white relative border-t border-divider overflow-hidden overflow-x-clip scroll-mt-20 md:scroll-mt-24"
    >
      {/* Blueprint grid pattern with subtle site-blue lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 -z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(14, 116, 144, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(14, 116, 144, 0.07) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Soft ambient site-blue cyan glow behind center stage */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[700px] h-[340px] sm:h-[450px] bg-accent/15 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with Ref Visual Accents */}
        <div className="relative text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          {/* Decorative Floating Doodle Left (Notebooks / Code Books) */}
          <div className="hidden lg:flex absolute -left-20 top-2 flex-col items-center select-none pointer-events-none">
            <div className="w-16 h-16 rounded-2xl bg-white/95 border border-slate-200 shadow-md p-3 rotate-[-12deg] flex items-center justify-center text-accent-dark transform hover:rotate-0 transition-transform">
              <BookOpen size={34} weight="duotone" className="text-accent-dark" />
            </div>
            <div className="w-14 h-4 bg-accent/30 rounded-full blur-xs mt-2" />
          </div>

          {/* Decorative Floating Doodle Right (Graduation Cap) */}
          <div className="hidden lg:flex absolute -right-20 top-0 flex-col items-center select-none pointer-events-none">
            <div className="w-16 h-16 rounded-2xl bg-white/95 border border-slate-200 shadow-md p-3 rotate-[12deg] flex items-center justify-center text-accent-dark transform hover:rotate-0 transition-transform">
              <GraduationCap size={36} weight="duotone" className="text-accent-dark" />
            </div>
            <div className="w-14 h-4 bg-accent/30 rounded-full blur-xs mt-2" />
          </div>

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-slate-200/90 text-ink-heading text-xs font-semibold tracking-wider uppercase mb-3 shadow-xs">
            <Terminal size={14} weight="bold" className="text-accent-dark" />
            <span>{t('events.eyebrow')}</span>
          </div>

          {/* Headline with Site Blue Hand-Drawn Brush Underline */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            {t('events.title')}
          </h2>

          <p className="text-base sm:text-lg text-ink-body leading-relaxed max-w-2xl mx-auto">
            {t('events.subheading')}
          </p>

          {/* Filter Pills */}
          <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
            <button
              onClick={() => handleSelectFilter('all')}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#0e7490] text-white shadow-xs'
                  : 'bg-white text-ink-body border border-slate-200 hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              {t('events.filter_all')} ({events.length})
            </button>
            <button
              onClick={() => handleSelectFilter('workshops')}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                filter === 'workshops'
                  ? 'bg-[#0e7490] text-white shadow-xs'
                  : 'bg-white text-ink-body border border-slate-200 hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              {t('events.filter_workshops')}
            </button>
            <button
              onClick={() => handleSelectFilter('bootcamps')}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                filter === 'bootcamps'
                  ? 'bg-[#0e7490] text-white shadow-xs'
                  : 'bg-white text-ink-body border border-slate-200 hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              {t('events.filter_bootcamps')}
            </button>
            <button
              onClick={() => handleSelectFilter('news')}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                filter === 'news'
                  ? 'bg-[#0e7490] text-white shadow-xs'
                  : 'bg-white text-ink-body border border-slate-200 hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              {t('events.filter_news', 'News')}
            </button>
            <button
              onClick={() => handleSelectFilter('unclassified')}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                filter === 'unclassified'
                  ? 'bg-[#0e7490] text-white shadow-xs'
                  : 'bg-white text-ink-body border border-slate-200 hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              {t('events.filter_unclassified', 'Unclassified')}
            </button>
          </div>
        </div>

        {/* Carousel & Timeline Container */}
        {loading ? (
          <div className="py-20 text-center text-ink-muted">
            <div className="inline-block w-8 h-8 border-2 border-accent-dark border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm">{t('events.loading')}</p>
          </div>
        ) : currentEvents.length > 0 ? (
          <div>
            {/* The 3D Cards Carousel Stage */}
            <div className="relative w-full h-[460px] sm:h-[500px] md:h-[520px] flex items-center justify-center overflow-hidden">
              {/* Left / Right Nav Arrows */}
              <button
                onClick={prevEvent}
                className="absolute left-2 sm:left-4 md:left-8 z-40 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-ink-heading hover:text-accent-dark border border-slate-200 hover:border-accent-dark shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
                aria-label="Previous event"
              >
                <CaretLeft size={20} weight="bold" />
              </button>
              <button
                onClick={nextEvent}
                className="absolute right-2 sm:right-4 md:right-8 z-40 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-ink-heading hover:text-accent-dark border border-slate-200 hover:border-accent-dark shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
                aria-label="Next event"
              >
                <CaretRight size={20} weight="bold" />
              </button>

              {/* Cards Row */}
              <div className="relative w-full h-full flex items-center justify-center">
                {currentEvents.map((event, index) => {
                  const style = getCardStyle(index)
                  const isCurrent = index === safeActiveIndex
                  const evType = getEventType(event)
                  const coverImage =
                    event.images?.find((media) => !isVideoMedia(media)) ||
                    '/assets/welcome_day_2024_11_04/detailed.jpg'

                  return (
                    <motion.div
                      key={event.id || event.title}
                      initial={false}
                      animate={{
                        x: style.x,
                        y: style.y,
                        scale: style.scale,
                        opacity: style.opacity,
                        zIndex: style.zIndex,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: shouldReduceMotion ? 500 : 200,
                        damping: 25,
                        mass: 0.9,
                      }}
                      drag={isCurrent ? 'x' : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.2}
                      onDragEnd={(e, { offset, velocity }) => {
                        if (offset.x > 50 || velocity.x > 200) {
                          prevEvent()
                        } else if (offset.x < -50 || velocity.x < -200) {
                          nextEvent()
                        }
                      }}
                      style={{
                        pointerEvents: style.pointerEvents,
                        position: 'absolute',
                      }}
                      onClick={() => {
                        if (!isCurrent) {
                          setActiveIndex(index)
                        }
                      }}
                      className={`w-[290px] sm:w-[350px] md:w-[410px] h-[410px] sm:h-[450px] md:h-[470px] rounded-3xl overflow-hidden transition-shadow select-none ${
                        isCurrent
                          ? 'shadow-[0_20px_50px_rgba(14,30,46,0.18)] cursor-grab active:cursor-grabbing'
                          : 'shadow-md hover:shadow-xl cursor-pointer'
                      }`}
                    >
                      {/* Background Image Layer */}
                      <div className="relative w-full h-full bg-slate-900 overflow-hidden">
                        <img
                          src={coverImage}
                          alt={event.title}
                          className={`w-full h-full object-cover transition-transform duration-700 ${
                            isCurrent ? 'scale-100' : 'scale-105 filter brightness-90 hover:brightness-100'
                          }`}
                          loading="lazy"
                        />

                        {/* Subtle dark gradient overlay at the bottom */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />

                        {/* Top Chips on Card */}
                        <div className="absolute top-4 left-4 flex items-center gap-1.5 flex-wrap z-10">
                          {!isDateUnspecified(event.date) && (
                            <div className="bg-white/95 backdrop-blur-md border border-white/60 px-3 py-1 rounded-full text-xs font-mono font-semibold text-ink-heading shadow-xs flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-accent" />
                              <span>{isDateTbd(event.date) ? 'TO BE DETERMINED' : event.date}</span>
                            </div>
                          )}
                          {evType !== 'unclassified' && (
                            <div className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold shadow-xs backdrop-blur-md border ${
                              evType === 'bootcamp'
                                ? 'bg-purple-950/85 text-purple-200 border-purple-400/50'
                                : evType === 'news'
                                ? 'bg-emerald-950/85 text-emerald-200 border-emerald-400/50'
                                : 'bg-cyan-950/85 text-cyan-200 border-cyan-400/50'
                            }`}>
                              <span>{t(`events.type_${evType}`, evType)}</span>
                            </div>
                          )}
                        </div>

                        {/* Bottom Info Card Container */}
                        <motion.div
                          initial={false}
                          animate={{
                            opacity: isCurrent ? 1 : 0,
                            y: isCurrent ? 0 : 20,
                            scale: isCurrent ? 1 : 0.96,
                          }}
                          transition={{
                            duration: 0.28,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={{ pointerEvents: isCurrent ? 'auto' : 'none' }}
                          className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-xl text-left"
                        >
                          {/* Metadata Row with Site Blue Icons */}
                          <div className="flex items-center justify-between text-xs font-semibold mb-2 text-slate-700">
                            <div className="flex items-center gap-1.5">
                              <MapPin size={16} weight="bold" className="text-accent-dark" />
                              <span>{event.location || 'Faculty of MIT'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {evType !== 'unclassified' && (
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border uppercase tracking-wider ${
                                  evType === 'bootcamp'
                                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                                    : evType === 'news'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                                }`}>
                                  {t(`events.type_${evType}`, evType)}
                                </span>
                              )}
                              {event.status === 'started' && (
                                <span className="inline-flex items-center gap-1 text-amber-900 font-mono text-[10px] bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300 font-bold animate-pulse">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  <span>{t('spotlight.started', 'Started')}</span>
                                </span>
                              )}
                              {event.status === 'upcoming' && event.start_time && (
                                <span className="inline-flex items-center gap-1 text-[#0e7490] font-mono text-[11px] bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-200/60 font-semibold">
                                  <Clock size={12} weight="bold" />
                                  <span>{t('spotlight.starts', 'Starts')} {event.start_time}</span>
                                </span>
                              )}
                              {Boolean(event.duration_days && event.duration_days > 0) && (
                                <span className="text-slate-500 font-mono text-[11px]">
                                  {event.duration_days === 1
                                    ? `· 1 ${t('events.days', 'Day')}`
                                    : `· ${event.duration_days} ${t('events.days', 'Days')}`}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Event Title */}
                          <h3 className="text-base sm:text-lg font-bold font-headline text-ink-heading leading-snug tracking-tight mb-3 line-clamp-2">
                            {event.title}
                          </h3>

                          {/* Action CTA Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedEvent(event)
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-[#0e7490] text-[#0e1e2e] hover:text-white border border-slate-200 hover:border-[#0e7490] text-xs font-semibold flex items-center justify-center gap-2 transition-all group/btn shadow-xs cursor-pointer"
                          >
                            <span>{t('events.view_details')}</span>
                            <ArrowRight
                              size={14}
                              weight="bold"
                              className="group-hover/btn:translate-x-1 transition-transform"
                            />
                          </button>
                        </motion.div>

                        {/* Minimal bottom label on flanking cards */}
                        <motion.div
                          initial={false}
                          animate={{
                            opacity: isCurrent ? 0 : 1,
                            y: isCurrent ? 10 : 0,
                          }}
                          transition={{
                            duration: 0.22,
                          }}
                          style={{ pointerEvents: isCurrent ? 'none' : 'auto' }}
                          className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-xl p-3 text-white text-left"
                        >
                          {!isDateUnspecified(event.date) && (
                            <span className="text-[11px] font-semibold text-slate-300 block">
                              {formatFullDate(event.date)}
                            </span>
                          )}
                          <span className="text-xs font-bold font-headline truncate block text-white">
                            {event.title}
                          </span>
                        </motion.div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Timeline Ruler & Date Markers (Site Blue Theme) */}
            <div className="relative max-w-4xl mx-auto mt-8 sm:mt-10 px-4">
              {/* Horizontal Ruler Track with Vertical Tick Lines */}
              <div
                className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-4 pointer-events-none -z-0"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to right, #cbd5e1 0px, #cbd5e1 1.5px, transparent 1.5px, transparent 6.5px)',
                }}
              />

              {/* Timeline Markers Flex Bar */}
              <div
                ref={timelineRef}
                className="relative z-10 flex items-center justify-start sm:justify-between gap-3 sm:gap-4 overflow-x-auto no-scrollbar py-4 px-4 sm:px-2 scroll-smooth"
                style={{ scrollPadding: '0 1rem' }}
              >
                {currentEvents.map((event, index) => {
                  const isCurrent = index === safeActiveIndex
                  const dayNum = getDayNumber(event.date)
                  const pillDate = formatPillDate(event.date)

                  return (
                    <motion.div
                      key={event.id || event.title}
                      data-active={isCurrent ? 'true' : 'false'}
                      layout
                      transition={{
                        type: 'spring',
                        stiffness: 220,
                        damping: 24,
                      }}
                      className="shrink-0 flex items-center justify-center relative"
                    >
                      {/* Active Ring in Site Cyan Accent */}
                      {isCurrent && (
                        <motion.div
                          layoutId="activeTimelineGlowRing"
                          className="absolute -inset-1 rounded-full border border-accent ring-4 ring-accent/30 bg-accent/15 backdrop-blur-xs pointer-events-none"
                          transition={{
                            type: 'spring',
                            stiffness: 240,
                            damping: 24,
                          }}
                        />
                      )}

                      {/* Morphing Button: Site Blue with Electric Cyan Accent */}
                      <motion.button
                        layout
                        onClick={() => setActiveIndex(index)}
                        className={`relative z-10 flex items-center justify-center rounded-full bg-[#0e7490] text-white font-bold shadow-md cursor-pointer focus:outline-none transition-colors duration-200 select-none ${
                          isCurrent
                            ? 'px-5 sm:px-6 py-1.5 text-xs sm:text-sm tracking-wide shadow-lg border border-accent/80 hover:bg-[#0c627a]'
                            : 'w-10 h-10 sm:w-11 sm:h-11 text-xs sm:text-sm hover:bg-[#0c627a] hover:scale-110 active:scale-95'
                        }`}
                        transition={{
                          type: 'spring',
                          stiffness: 220,
                          damping: 24,
                        }}
                        title={`${event.title} - ${formatFullDate(event.date)}`}
                      >
                        <motion.span layout="position" className="whitespace-nowrap">
                          {isCurrent ? pillDate : dayNum}
                        </motion.span>
                      </motion.button>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 px-6 max-w-xl mx-auto rounded-3xl bg-slate-50/80 border border-slate-200 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-accent-dark mx-auto mb-4 shadow-2xs">
              <Sparkle size={26} weight="duotone" />
            </div>
            <p className="font-headline font-bold text-lg text-slate-800 mb-2">
              {filter === 'news'
                ? t('events.no_news', 'No news yet to display here')
                : filter === 'workshops'
                ? t('events.no_workshops', 'No workshops found yet.')
                : filter === 'bootcamps'
                ? t('events.no_bootcamps', 'No bootcamps found yet.')
                : filter === 'unclassified'
                ? t('events.no_unclassified', 'No unclassified events found.')
                : t('events.no_results', 'No matching sessions found')}
            </p>
            <p className="text-xs text-slate-500 font-mono">
              {filter === 'news'
                ? t('events.no_news_sub', 'Check back soon for new club announcements and curriculum updates.')
                : t('events.try_adjusting', 'Try adjusting your search query or filter selection.')}
            </p>
          </div>
        )}
      </div>

      {/* In-Page Interactive Detail Modal with Photo Archive */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0e1e2e]/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              initial={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative p-6 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Actions: QR Code Icon + Standalone Page Icon + Close Button (flips to left in RTL) */}
              <div className={`absolute top-5 flex items-center gap-2 z-20 ${isRTL ? 'left-5' : 'right-5'}`}>
                <button
                  type="button"
                  onClick={() => {
                    const origin =
                      typeof window !== 'undefined'
                        ? window.location.origin
                        : 'https://css-club.univ-saida.dz'
                    setQrModal({
                      open: true,
                      url: `${origin}/?archive=${selectedEvent.id}#events`,
                      title: selectedEvent.title,
                    })
                  }}
                  className="text-[#0e3f82] hover:bg-blue-50 bg-slate-100 p-2 rounded-lg border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                  aria-label={t('events.qr_show_archive', 'Show standalone archive QR code')}
                  title={t('events.qr_show_archive', 'Show standalone archive QR code')}
                >
                  <QrCode size={18} weight="bold" />
                </button>
                <Link
                  href={`/events/${selectedEvent.id}`}
                  className="text-ink-muted hover:text-[#0e7490] bg-slate-100 hover:bg-cyan-50 p-2 rounded-lg border border-slate-200 hover:border-cyan-200 transition-colors cursor-pointer"
                  aria-label={t('events.open_page', 'Open event page')}
                  title={t('events.open_page', 'Open event page')}
                >
                  <ArrowSquareOut size={18} weight="bold" />
                </Link>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="text-ink-muted hover:text-ink-heading bg-slate-100 hover:bg-slate-200 p-2 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                  aria-label={t('events.close_modal', 'Close')}
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              {/* Modal Header */}
              <div className={`mb-6 ${isRTL ? 'pl-28' : 'pr-28'}`}>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="inline-block bg-accent/20 border border-accent/40 text-accent-dark font-semibold text-xs rounded-full py-0.5 px-3">
                    {t('events.badge_record', 'Curriculum Record')}
                  </span>
                  {getEventType(selectedEvent) !== 'unclassified' && (
                    <span className={`inline-block font-semibold text-xs rounded-full py-0.5 px-3 border ${
                      getEventType(selectedEvent) === 'bootcamp'
                        ? 'bg-purple-100 text-purple-800 border-purple-200'
                        : getEventType(selectedEvent) === 'news'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-cyan-100 text-cyan-800 border-cyan-200'
                    }`}>
                      {t(`events.type_${getEventType(selectedEvent)}`, getEventType(selectedEvent))}
                    </span>
                  )}
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading mb-3">
                  {selectedEvent.title}
                </h3>

                <div className="flex flex-wrap gap-2 text-xs">
                  {selectedEvent.status === 'started' && (
                    <div className="flex items-center gap-1.5 bg-amber-100 border border-amber-300 px-3 py-1.5 rounded-lg text-amber-900 font-bold font-mono shadow-2xs">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span>{t('spotlight.started', 'Started · In Progress')}</span>
                    </div>
                  )}

                  {!isDateUnspecified(selectedEvent.date) && (
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-ink-heading font-medium">
                      <CalendarBlank size={15} className="text-accent-dark" />
                      <span>{formatFullDate(selectedEvent.date)}</span>
                    </div>
                  )}

                  {selectedEvent.status === 'upcoming' && selectedEvent.start_time && (
                    <div className="flex items-center gap-1.5 bg-cyan-50 border border-cyan-200 px-3 py-1.5 rounded-lg text-[#0e7490] font-semibold font-mono">
                      <Clock size={15} className="text-[#0e7490]" />
                      <span>{t('spotlight.starts', 'Starts')} {selectedEvent.start_time}</span>
                    </div>
                  )}

                  {Boolean(selectedEvent.duration_days && selectedEvent.duration_days > 0) && (
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-ink-heading font-medium">
                      <span>
                        {selectedEvent.duration_days}{' '}
                        {selectedEvent.duration_days === 1
                          ? t('events.day_session', 'Day Session')
                          : t('events.days_bootcamp', 'Days Bootcamp')}
                      </span>
                    </div>
                  )}

                  {selectedEvent.location && (
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-ink-heading font-medium">
                      <MapPin size={15} className="text-accent-dark" />
                      <span>{selectedEvent.location}</span>
                    </div>
                  )}
                </div>

                {selectedEvent.registration_enabled && (
                  <div className="mt-4">
                    {selectedEvent.registration_type === 'external' && selectedEvent.registration_url ? (
                      <a
                        href={selectedEvent.registration_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary-action inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-5 py-2.5 shadow-sm"
                      >
                        <Ticket size={16} weight="bold" />
                        <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                        <ArrowSquareOut size={15} weight="bold" />
                      </a>
                    ) : (
                      <Link
                        href={`/events/${selectedEvent.id}/register`}
                        className="btn-primary-action inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-5 py-2.5 shadow-sm"
                      >
                        <Ticket size={16} weight="bold" />
                        <span>{t('spotlight.register_btn', 'Register for Event')}</span>
                        <ArrowRight size={15} weight="bold" />
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {/* Event Description */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 mb-6 text-sm text-slate-700 leading-relaxed whitespace-pre-line shadow-xs">
                <h2 className="text-xs uppercase tracking-wider text-ink-heading font-bold mb-3">
                  {t('events.about_session')}
                </h2>
                <div className="space-y-4">
                  {selectedEvent.description.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="text-slate-700" style={{ color: '#334155' }}>
                      <LinkifiedText text={paragraph} />
                    </p>
                  ))}
                </div>
              </div>

              {/* Event Gallery */}
              {selectedEvent.images && selectedEvent.images.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-heading mb-3">
                    {t('events.photo_archive')} ({selectedEvent.images.length})
                  </h4>
                  <div className="rounded-xl overflow-hidden bg-slate-50 border border-slate-200 p-2">
                    <ImageCarousel images={selectedEvent.images} />
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-slate-200">
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-ink-heading text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t('events.close_modal')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <QrCodeModal
        isOpen={qrModal.open}
        onClose={() => setQrModal((prev) => ({ ...prev, open: false }))}
        url={qrModal.url}
        title={qrModal.title}
        subtitle={t('events.qr_scan_archive', 'Scan QR code to view the standalone archive page')}
      />
    </section>
  )
}
