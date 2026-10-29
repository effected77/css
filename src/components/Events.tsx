'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState } from 'react'

interface Event {
  id: string
  title: string
  date: string
  location: string
  description: string
  images: string[]
}

export default function Events() {
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [previousEvents, setPreviousEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch the events data
    fetch('/api/events')
      .then(res => res.json())
      .then(events => {
        const now = new Date()
        // Filter for upcoming events
        const futureEvents = events.filter((event: Event) => new Date(event.date) >= now)
        const sortedUpcoming = futureEvents.sort(
          (a: Event, b: Event) => new Date(a.date).getTime() - new Date(b.date).getTime()
        )
        setUpcomingEvents(sortedUpcoming)
        
        // Filter for past events
        const pastEvents = events.filter((event: Event) => new Date(event.date) < now)
        // Sort by date, most recent first
        const sortedEvents = pastEvents.sort(
          (a: Event, b: Event) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
        setPreviousEvents(sortedEvents)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading events:', err)
        setLoading(false)
      })
  }, [])

  return (
    <section id="events" className="py-20 bg-primary/50">
      <div className="container mx-auto px-4">
        {/* Upcoming Events Section */}
        {upcomingEvents.length > 0 && (
          <div className="mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-title"
            >
              Upcoming Events
            </motion.h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
              {upcomingEvents.map((event, index) => (
                <motion.div
                  key={event.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative rounded-xl overflow-hidden bg-gradient-to-br from-primary/60 to-primary/90 shadow-lg hover:shadow-accent/20 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="h-full flex flex-col">
                    {/* Image container with overlay gradient */}
                    <div className="relative h-48 overflow-hidden">
                      {event.images && event.images.length > 0 ? (
                        <>
                          <img 
                            src={event.images[0]} 
                            alt={event.title} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent opacity-70"></div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-accent/10">
                          <div className="text-accent text-xl font-semibold">Event Photo</div>
                        </div>
                      )}
                      {/* Date badge */}
                      <div className="absolute top-3 right-3 bg-accent/90 text-black text-sm font-medium py-1 px-2 rounded-md shadow-lg transform transition-transform group-hover:scale-105">
                        {new Date(event.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-5 flex flex-col flex-grow">
                      <h3 className="text-xl font-bold mb-3 text-white group-hover:text-accent transition-colors">
                        {event.title}
                      </h3>
                      
                      <p className="text-gray-300 line-clamp-3 mb-4 flex-grow">
                        {event.description}
                      </p>
                      
                      <Link 
                        href={`/events/${event.id}`} 
                        className="relative overflow-hidden rounded-md bg-accent/20 hover:bg-accent/30 text-white hover:text-white font-medium py-2.5 px-4 text-center transition-all duration-300 group-hover:bg-accent/40 mt-auto"
                      >
                        <span className="relative z-10 flex items-center justify-center">
                          View Details
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </span>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Join Us Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-black bg-accent hover:bg-accent/90 rounded-lg shadow-lg hover:shadow-accent/50 transition-all duration-300 transform hover:scale-105"
              >
                Join Us
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </motion.div>
          </div>
        )}

        {/* Previous Events Section */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-title"
        >
          Previous Events
        </motion.h2>

        {loading ? (
          <div className="text-center py-10">
            <p className="text-xl text-gray-300">Loading events...</p>
          </div>
        ) : previousEvents.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {previousEvents.map((event, index) => (
            <motion.div
              key={event.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative rounded-xl overflow-hidden bg-gradient-to-br from-primary/60 to-primary/90 shadow-lg hover:shadow-accent/20 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="h-full flex flex-col">
                {/* Image container with overlay gradient */}
                <div className="relative h-48 overflow-hidden">
                  {event.images && event.images.length > 0 ? (
                    <>
                      <img 
                        src={event.images[0]} 
                        alt={event.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent opacity-70"></div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-accent/10">
                      <div className="text-accent text-xl font-semibold">Event Photo</div>
                    </div>
                  )}
                  {/* Date badge */}
                  <div className="absolute top-3 right-3 bg-accent/90 text-black text-sm font-medium py-1 px-2 rounded-md shadow-lg transform transition-transform group-hover:scale-105">
                    {new Date(event.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-xl font-bold mb-3 text-white group-hover:text-accent transition-colors">
                    {event.title}
                  </h3>
                  
                  <p className="text-gray-300 line-clamp-3 mb-4 flex-grow">
                    {event.description}
                  </p>
                  
                  <Link 
                    href={`/events/${event.id}`} 
                    className="relative overflow-hidden rounded-md bg-accent/20 hover:bg-accent/30 text-white hover:text-white font-medium py-2.5 px-4 text-center transition-all duration-300 group-hover:bg-accent/40 mt-auto"
                  >
                    <span className="relative z-10 flex items-center justify-center">
                      View Details
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </span>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-xl text-gray-300">No previous events to display.</p>
          </div>
        )}
      </div>
    </section>
  )
}
