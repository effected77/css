'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiCalendar, FiMapPin, FiArrowLeft, FiLoader } from 'react-icons/fi'
import ImageCarousel from '@/components/ImageCarousel'

// Define Event interface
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
  const router = useRouter()
  const { id } = useParams()
  const eventId = Array.isArray(id) ? id[0] : id
  
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [relatedEvents, setRelatedEvents] = useState<Event[]>([])

  useEffect(() => {
    // Fetch the individual event data
    const fetchEventDetails = async () => {
      try {
        const response = await fetch(`/api/events/${eventId}`)
        
        if (!response.ok) {
          throw new Error('Event not found')
        }
        
        const eventData = await response.json()
        setEvent(eventData)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching event:', error)
        setError('Failed to load event details')
        setLoading(false)
      }
    }

    // Fetch other events for the "Other Events" section
    const fetchOtherEvents = async () => {
      try {
        const response = await fetch('/api/events')
        if (!response.ok) {
          throw new Error('Failed to load events')
        }
        
        const data = await response.json()
        
        // Filter out current event and get up to 3 other events
        const filteredEvents = data.events
          .map((event: any, index: number) => ({ ...event, id: String(index) }))
          .filter((event: any, index: number) => String(index) !== eventId)
          .slice(0, 3)
        
        setRelatedEvents(filteredEvents)
      } catch (error) {
        console.error('Error fetching related events:', error)
      }
    }

    if (eventId) {
      fetchEventDetails()
      fetchOtherEvents()
    }
  }, [eventId])

  if (loading) {
    return (
      <main className="pt-32 min-h-screen">
        <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center">
          <FiLoader size={40} className="animate-spin text-accent mb-4" />
          <p className="text-xl text-gray-300">Loading event details...</p>
        </div>
      </main>
    )
  }

  if (error || !event) {
    return (
      <main className="pt-32 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-center text-white">Event not found</h1>
          <p className="text-center text-gray-300 mt-4">{error || 'The requested event could not be found.'}</p>
          <div className="text-center mt-8">
            <Link href="/events" className="btn btn-primary">
              <FiArrowLeft className="mr-2" /> Back to Events
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }
    return new Date(dateString).toLocaleDateString('en-US', options)
  }

  return (
    <main className="pt-24 md:pt-32 min-h-screen bg-gradient-to-b from-primary to-primary/60">
      <div className="container mx-auto px-4 py-8">
        {/* Floating back button with improved design */}
        <Link 
          href="/events" 
          className="inline-flex items-center bg-primary/70 hover:bg-primary text-white py-1.5 px-3 md:py-2 md:px-4 rounded-lg mb-4 md:mb-8 shadow-lg hover:shadow-accent/10 transition-all duration-300 group fixed top-20 left-4 md:relative md:top-0 md:left-0 z-10 text-sm md:text-base"
        >
          <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" /> 
          <span>Back to Events</span>
        </Link>

        {/* Event Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-xl overflow-hidden shadow-xl mb-8 md:mb-12 bg-gradient-to-br from-primary/80 to-primary/50"
        >
          {/* Header with background image */}
          <div className="relative">
            {event.images && event.images.length > 0 && (
              <div className="absolute inset-0 opacity-30">
                <img 
                  src={event.images[0]} 
                  alt={event.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-primary/30"></div>
              </div>
            )}
            
            <div className="relative p-4 sm:p-6 md:p-12 pt-8 md:pt-16">
              {/* Event badge */}
              <div className="inline-block bg-accent text-black font-medium text-sm rounded-full py-1 px-4 mb-4 shadow-lg">
                Past Event
              </div>
              
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white mb-4 md:mb-6 leading-tight">
                {event.title}
              </h1>
              
              {/* Event metadata in modern card format */}
              <div className="flex flex-wrap gap-3 md:gap-4 mb-6 md:mb-8">
                <div className="flex items-center bg-white/5 backdrop-blur-sm rounded-lg p-2 sm:p-3 pr-3 sm:pr-5 shadow-inner w-full sm:w-auto">
                  <div className="bg-accent/20 rounded-lg p-1.5 sm:p-2 mr-2 sm:mr-3 flex-shrink-0">
                    <FiCalendar className="text-accent" size={20} />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm text-gray-300">Date</div>
                    <div className="font-medium text-white text-sm sm:text-base">{formatDate(event.date)}</div>
                  </div>
                </div>
                
                {/* Duration card - always show, even for 1-day events */}
                <div className="flex items-center bg-white/5 backdrop-blur-sm rounded-lg p-2 sm:p-3 pr-3 sm:pr-5 shadow-inner w-full sm:w-auto">
                  <div className="bg-accent/20 rounded-lg p-1.5 sm:p-2 mr-2 sm:mr-3 flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="text-accent" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 2v2M14 2v2M12 14v-4M12 14l3 2"></path>
                      <rect width="16" height="16" x="4" y="4" rx="2"></rect>
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm text-gray-300">Duration</div>
                    <div className="font-medium text-white text-sm sm:text-base">
                      {event.duration_days} {event.duration_days === 1 ? 'day' : 'days'}
                    </div>
                  </div>
                </div>
                
                {event.location && (
                  <div className="flex items-center bg-white/5 backdrop-blur-sm rounded-lg p-2 sm:p-3 pr-3 sm:pr-5 shadow-inner w-full sm:w-auto">
                    <div className="bg-accent/20 rounded-lg p-1.5 sm:p-2 mr-2 sm:mr-3 flex-shrink-0">
                      <FiMapPin className="text-accent" size={20} />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm text-gray-300">Location</div>
                      <div className="font-medium text-white text-sm sm:text-base">{event.location}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Event description with improved layout */}
          <div className="p-4 sm:p-6 md:px-12 md:pb-12 pt-0 md:pt-0">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 sm:p-6 shadow-inner">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-white flex items-center">
                <span className="bg-accent/20 rounded-lg p-1.5 sm:p-2 mr-2 sm:mr-3 inline-flex flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="text-accent" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 16v-4"></path>
                    <path d="M12 8h.01"></path>
                  </svg>
                </span>
                About this event
              </h2>
              <div className="text-gray-200 whitespace-pre-line leading-relaxed text-sm sm:text-base">
                {event.description && 
                  <div className="space-y-4">
                    {event.description.split('\n\n').map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                }
              </div>
            </div>
          </div>
        </motion.div>

        {/* Photo Gallery Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8 md:mb-12 bg-primary/30 rounded-xl p-0 sm:p-6 md:p-8 shadow-lg"
        >
          <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
            <span className="bg-accent/20 rounded-lg p-2 mr-3 inline-flex">
              <svg xmlns="http://www.w3.org/2000/svg" className="text-accent" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 2v5h5"></path>
                <path d="M15 10v12H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11z"></path>
                <path d="M20 7v12a2 2 0 0 1-2 2h-9"></path>
                <circle cx="7" cy="13" r="2"></circle>
              </svg>
            </span>
            Event Gallery
          </h2>
          <div className="bg-primary/20 rounded-none sm:rounded-lg p-0 sm:p-4 md:p-6 mx-0 sm:mx-0 sm:mt-0">
            <ImageCarousel images={event.images || []} />
          </div>
        </motion.div>

        {/* Other Events Section */}
        {relatedEvents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-primary/30 rounded-xl p-4 sm:p-6 md:p-8 shadow-lg"
          >
            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
              <span className="bg-accent/20 rounded-lg p-2 mr-3 inline-flex">
                <svg xmlns="http://www.w3.org/2000/svg" className="text-accent" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2"></rect>
                  <path d="M3 9h18"></path>
                  <path d="M9 3v18"></path>
                </svg>
              </span>
              Related Events
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {relatedEvents.map((relatedEvent) => (
                <Link 
                  key={relatedEvent.id} 
                  href={`/events/${relatedEvent.id}`}
                  className="group bg-primary/50 hover:bg-primary/70 transition-all duration-300 rounded-lg p-3 sm:p-5 flex flex-col shadow-md hover:shadow-accent/10 hover:-translate-y-1"
                >
                  {/* Date badge */}
                  <div className="inline-block self-start bg-accent/90 text-black text-sm font-medium py-0.5 px-2 rounded mb-3 transform transition-transform group-hover:scale-105">
                    {formatDate(relatedEvent.date)}
                  </div>
                  
                  <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 text-white group-hover:text-accent transition-colors">
                    {relatedEvent.title}
                  </h3>
                  
                  <p className="text-gray-300 text-sm sm:text-base line-clamp-2 mb-3 sm:mb-4 flex-grow">{relatedEvent.description}</p>
                  
                  <div className="flex justify-end text-accent group-hover:translate-x-1 transition-transform duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14"></path>
                      <path d="M12 5l7 7-7 7"></path>
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </main>
  )
}
