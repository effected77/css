'use client'

import { useState, useEffect } from 'react'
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
} from '@phosphor-icons/react'
import ImageCarousel from './ImageCarousel'

interface Event {
  id: string
  title: string
  date: string
  duration_days?: number
  location: string
  description: string
  images: string[]
}

export default function Events() {
  const [events, setEvents] = useState<Event[]>([])
  const [filter, setFilter] = useState<'all' | 'workshops' | 'bootcamps'>('all')
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const cleanEvents = data.map((ev: Event) => ({
            ...ev,
            description: ev.description ? ev.description.replace(/[--]/g, '-') : '',
          }))
          setEvents(cleanEvents)
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error loading events:', err)
        setLoading(false)
      })
  }, [])

  const filteredEvents = events.filter((ev) => {
    if (filter === 'workshops') return ev.title.toLowerCase().includes('workshop') || ev.title.toLowerCase().includes('session')
    if (filter === 'bootcamps') return ev.title.toLowerCase().includes('bootcamp')
    return true
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <section id="events" className="py-20 md:py-28 bg-base relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-divider text-ink-heading text-xs font-semibold tracking-wider uppercase mb-3 shadow-xs">
            <Terminal size={14} weight="bold" className="text-accent-dark" />
            <span>Curriculum & Archive</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            Workshops &{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">Bootcamps</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body leading-relaxed">
            Technical courses built and delivered by senior developers and club mentors. Real code. Real projects. Real skills.
          </p>

          {/* Filter Pills */}
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => setFilter('all')}
              className={`text-xs font-semibold px-4 py-2 rounded-full transition-all duration-200 ${
                filter === 'all'
                  ? 'bg-navy text-white shadow-xs'
                  : 'bg-white text-ink-body border border-divider hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              All Events ({events.length})
            </button>
            <button
              onClick={() => setFilter('workshops')}
              className={`text-xs font-semibold px-4 py-2 rounded-full transition-all duration-200 ${
                filter === 'workshops'
                  ? 'bg-navy text-white shadow-xs'
                  : 'bg-white text-ink-body border border-divider hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              Workshops
            </button>
            <button
              onClick={() => setFilter('bootcamps')}
              className={`text-xs font-semibold px-4 py-2 rounded-full transition-all duration-200 ${
                filter === 'bootcamps'
                  ? 'bg-navy text-white shadow-xs'
                  : 'bg-white text-ink-body border border-divider hover:text-ink-heading hover:bg-slate-50'
              }`}
            >
              Bootcamps
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="py-16 text-center text-ink-muted">
            <div className="inline-block w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm">Loading curriculum events...</p>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id || event.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group rounded-2xl bg-white border border-divider overflow-hidden flex flex-col justify-between hover:border-slate-400 hover:shadow-[0_10px_30px_rgba(14,30,46,0.08)] transition-all duration-300 shadow-xs"
              >
                <div>
                  {/* Card Image Stage */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 border-b border-divider">
                    {event.images && event.images.length > 0 ? (
                      <img
                        src={event.images[0]}
                        alt={event.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-accent-dark">
                        <Sparkle size={32} weight="duotone" />
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md border border-divider px-2.5 py-1 rounded-md text-[11px] font-semibold text-ink-heading shadow-xs">
                      {formatDate(event.date)}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-xs text-ink-muted font-medium">
                      {event.duration_days && (
                        <span>
                          {event.duration_days} {event.duration_days === 1 ? 'day session' : 'days bootcamp'}
                        </span>
                      )}
                      <span>-</span>
                      <span>Faculty of MIT</span>
                    </div>

                    <h3 className="text-lg font-bold font-headline text-ink-heading mb-3 group-hover:text-accent-dark transition-colors leading-snug">
                      {event.title}
                    </h3>

                    <p className="text-sm text-ink-body line-clamp-3 leading-relaxed mb-4">
                      {event.description}
                    </p>
                  </div>
                </div>

                {/* Card Action */}
                <div className="p-6 pt-0">
                  <button
                    onClick={() => setSelectedEvent(event)}
                    className="w-full btn-secondary-action text-xs font-semibold py-2.5 flex items-center justify-center gap-1.5"
                  >
                    <span>View Details & Photos</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-10 rounded-2xl bg-white border border-divider text-center text-ink-muted shadow-xs">
            <p>No events found for this filter category.</p>
          </div>
        )}
      </div>

      {/* In-Page Interactive Detail Modal */}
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
              className="bg-white border border-divider rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative p-6 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedEvent(null)}
                className="absolute top-5 right-5 text-ink-muted hover:text-ink-heading bg-base hover:bg-slate-200 p-2 rounded-lg border border-divider transition-colors z-20"
                aria-label="Close modal"
              >
                <X size={18} weight="bold" />
              </button>

              {/* Modal Header */}
              <div className="mb-6 pr-10">
                <span className="inline-block bg-accent/20 border border-accent/40 text-ink-heading font-semibold text-xs rounded-full py-0.5 px-2.5 mb-2">
                  Curriculum Record
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading mb-3">
                  {selectedEvent.title}
                </h3>

                <div className="flex flex-wrap gap-2 text-xs">
                  <div className="flex items-center gap-1.5 bg-base border border-divider px-3 py-1.5 rounded-lg text-ink-heading font-medium">
                    <CalendarBlank size={14} className="text-accent-dark" />
                    <span>{formatDate(selectedEvent.date)}</span>
                  </div>

                  {selectedEvent.duration_days && (
                    <div className="flex items-center gap-1.5 bg-base border border-divider px-3 py-1.5 rounded-lg text-ink-heading font-medium">
                      <Clock size={14} className="text-accent-dark" />
                      <span>
                        {selectedEvent.duration_days} {selectedEvent.duration_days === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                  )}

                  {selectedEvent.location && (
                    <div className="flex items-center gap-1.5 bg-base border border-divider px-3 py-1.5 rounded-lg text-ink-heading font-medium">
                      <MapPin size={14} className="text-accent-dark" />
                      <span>{selectedEvent.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Event Description */}
              <div className="bg-base rounded-xl border border-divider p-5 mb-6 text-sm text-ink-body leading-relaxed whitespace-pre-line">
                {selectedEvent.description}
              </div>

              {/* Event Gallery */}
              {selectedEvent.images && selectedEvent.images.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-heading mb-3">
                    Photo Archive ({selectedEvent.images.length} photos)
                  </h4>
                  <div className="rounded-xl overflow-hidden bg-base border border-divider p-2">
                    <ImageCarousel images={selectedEvent.images} />
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-divider">
                <Link
                  href={`/events/${selectedEvent.id}`}
                  className="text-accent-dark hover:underline text-xs inline-flex items-center gap-1 font-semibold"
                >
                  <span>Standalone page archive</span>
                  <ArrowSquareOut size={14} />
                </Link>

                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2 rounded-lg bg-base hover:bg-slate-200 border border-divider text-ink-heading text-xs font-semibold transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
