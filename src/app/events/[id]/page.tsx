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
  FolderOpen,
} from '@phosphor-icons/react'
import ImageCarousel from '@/components/ImageCarousel'

interface Event {
  id: string
  title: string
  date: string
  duration_days: number
  location: string
  description: string
  folder: string
  images: string[]
}

export default function EventDetailPage() {
  const { id } = useParams()
  const eventId = Array.isArray(id) ? id[0] : id

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [relatedEvents, setRelatedEvents] = useState<Event[]>([])
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const response = await fetch(`/api/events/${eventId}`)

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
        const response = await fetch('/api/events')
        if (!response.ok) {
          throw new Error('Failed to load events')
        }

        const data = await response.json()
        if (Array.isArray(data)) {
          const filtered = data
            .filter((ev: any) => String(ev.id) !== eventId)
            .slice(0, 3)
            .map((ev: any) => ({
              ...ev,
              description: ev.description ? ev.description.replace(/[--]/g, '-') : '',
            }))
          setRelatedEvents(filtered)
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <main className="pt-28 pb-20 min-h-screen bg-base flex flex-col items-center justify-center">
        <CircleNotch size={36} className="animate-spin text-accent-dark mb-3" />
        <p className="text-sm text-ink-muted">Loading curriculum session...</p>
      </main>
    )
  }

  if (error || !event) {
    return (
      <main className="pt-28 pb-20 min-h-screen bg-base">
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl font-bold font-headline text-ink-heading mb-4">
            Event Not Found
          </h1>
          <p className="text-ink-body mb-8">
            {error || 'The requested event record does not exist in the curriculum database.'}
          </p>
          <Link href="/#events" className="btn-primary-action">
            <ArrowLeft size={16} weight="bold" />
            <span>Return to Curriculum</span>
          </Link>
        </div>
      </main>
    )
  }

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
            <span>Back to All Events</span>
          </Link>
        </div>

        {/* Hero Section */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl bg-white border border-divider p-6 sm:p-10 mb-10 shadow-[0_15px_40px_rgba(14,30,46,0.06)]"
        >
          <div className="inline-block bg-accent/20 border border-accent/40 text-ink-heading font-semibold text-xs rounded-full py-1 px-3 mb-4">
            Curriculum Record
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-6">
            {event.title}
          </h1>

          {/* Metadata Cards */}
          <div className="flex flex-wrap gap-3 mb-8">
            <div className="flex items-center gap-2.5 bg-base border border-divider px-4 py-2.5 rounded-xl font-medium">
              <CalendarBlank size={18} className="text-accent-dark" />
              <div>
                <span className="text-[10px] uppercase text-ink-muted block leading-none font-semibold">Date</span>
                <span className="text-xs font-semibold text-ink-heading leading-tight">
                  {formatDate(event.date)}
                </span>
              </div>
            </div>

            {Boolean(event.duration_days && event.duration_days > 0) && (
              <div className="flex items-center gap-2.5 bg-base border border-divider px-4 py-2.5 rounded-xl font-medium">
                <Clock size={18} className="text-accent-dark" />
                <div>
                  <span className="text-[10px] uppercase text-ink-muted block leading-none font-semibold">Duration</span>
                  <span className="text-xs font-semibold text-ink-heading leading-tight">
                    {event.duration_days} {event.duration_days === 1 ? 'day session' : 'days bootcamp'}
                  </span>
                </div>
              </div>
            )}

            {event.location && (
              <div className="flex items-center gap-2.5 bg-base border border-divider px-4 py-2.5 rounded-xl font-medium">
                <MapPin size={18} className="text-accent-dark" />
                <div>
                  <span className="text-[10px] uppercase text-ink-muted block leading-none font-semibold">Location</span>
                  <span className="text-xs font-semibold text-ink-heading leading-tight">
                    {event.location}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-slate-50 rounded-xl border border-divider p-6 mb-8 shadow-xs">
            <h2 className="text-xs uppercase tracking-wider text-ink-heading font-bold mb-3">
              About This Session
            </h2>
            <div className="space-y-4">
              {event.description.split('\n\n').map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-slate-700 text-sm sm:text-base leading-relaxed"
                  style={{ color: '#334155' }}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Gallery */}
          {event.images && event.images.length > 0 && (
            <div>
              <h2 className="text-xs uppercase tracking-wider text-ink-heading font-bold mb-4 flex items-center gap-2">
                <FolderOpen size={16} />
                <span>Session Photos ({event.images.length})</span>
              </h2>
              <ImageCarousel images={event.images} />
            </div>
          )}
        </motion.div>

        {/* Related Events Section */}
        {relatedEvents.length > 0 && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-headline text-ink-heading mb-6">
              Other Curriculum Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedEvents.map((item) => (
                <Link
                  key={item.id}
                  href={`/events/${item.id}`}
                  className="rounded-xl bg-white border border-divider p-5 flex flex-col justify-between hover:border-slate-400 hover:shadow-md transition-all group shadow-xs"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-accent-dark mb-2">
                      {formatDate(item.date)}
                    </div>
                    <h3 className="text-base font-bold font-headline text-ink-heading group-hover:text-accent-dark transition-colors mb-2 line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-ink-body line-clamp-2 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center text-xs text-ink-heading font-semibold gap-1 group-hover:translate-x-1 transition-transform">
                    <span>View Record</span>
                    <ArrowRight size={13} weight="bold" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
