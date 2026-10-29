'use client'

import { motion, LazyMotion, domAnimation } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { staggerContainer, staggerItem } from '@/utils/animations'
import ScrollAnimationWrapper from './ScrollAnimationWrapper'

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
  
  useEffect(() => {
    // Fetch the upcoming event data directly from the dedicated API
    fetch('/api/upcoming-event')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setUpcomingEvent(data)
        }
      })
      .catch(err => console.error('Error loading upcoming event:', err))
  }, [])

  return (
    <LazyMotion features={domAnimation}>
      <section id="upcoming-event" className="py-12 md:py-20 bg-primary/50">
        <div className="container mx-auto px-4">
          <ScrollAnimationWrapper
            animation="fadeUp"
            className="text-center max-w-3xl mx-auto mb-16"
            threshold={0.2}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
              Upcoming <span className="text-accent">Event</span>
            </h2>
            <p className="text-gray-300 text-base sm:text-lg px-3 sm:px-0">
              Don't miss our next exciting event! Mark your calendar and join us.
            </p>
          </ScrollAnimationWrapper>

          {upcomingEvent ? (
            <ScrollAnimationWrapper
              animation="scale"
              className="card p-0 overflow-hidden max-w-5xl mx-auto"
              threshold={0.1}
              delay={0.2}
            >
              <div className="grid md:grid-cols-2 gap-0 flex-col-reverse md:flex-row">
                <div className="aspect-auto bg-accent/10 flex items-center justify-center min-h-[200px] md:min-h-[300px]">
                  {upcomingEvent.images && upcomingEvent.images.length > 0 ? (
                    <motion.img 
                      src={upcomingEvent.images[0]} 
                      alt={upcomingEvent.title} 
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
                      loading="lazy"
                    />
                  ) : (
                    <motion.div 
                      className="text-accent text-2xl font-bold"
                      animate={{ 
                        opacity: [0.7, 1, 0.7],
                        scale: [1, 1.03, 1] 
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                        repeatType: "reverse"
                      }}
                    >Event Image</motion.div>
                  )}
                </div>
                <div className="p-4 sm:p-6 md:p-8 flex flex-col justify-between">
                  <div>
                    <motion.h3 
                      className="text-xl sm:text-2xl font-semibold mb-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      {upcomingEvent.title}
                    </motion.h3>
                    <motion.div 
                      className="text-accent mb-4"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      {new Date(upcomingEvent.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })} 
                    </motion.div>
                    <p className="text-gray-300 mb-4"><strong>Location:</strong> {upcomingEvent.location}</p>
                    <p className="text-gray-300 mb-6">{upcomingEvent.description}</p>
                  </div>
                  <motion.div 
                    className="flex flex-col sm:flex-row gap-2 sm:gap-4"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                  >
                    <motion.a 
                      href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-accent text-sm md:text-base py-2 md:py-3"
                      variants={staggerItem}
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: "0px 5px 15px rgba(0,0,0,0.2)",
                      }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Join Us
                    </motion.a>
                    <motion.div variants={staggerItem}>
                      <Link href="/events" className="btn btn-outline text-sm md:text-base py-2 md:py-3 inline-block w-full"
                        passHref
                      >
                            <span className="inline-block w-full">
                          More Events
                        </span>
                      </Link>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </ScrollAnimationWrapper>
          ) : (
            <motion.div 
              className="text-center py-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-xl text-gray-300">No upcoming events at this time. Check back soon!</p>
            </motion.div>
          )}
        </div>
      </section>
    </LazyMotion>
  )
}
