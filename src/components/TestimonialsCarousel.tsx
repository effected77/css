'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence, LazyMotion, domAnimation } from 'framer-motion'
import { FiChevronLeft, FiChevronRight, FiMessageCircle } from 'react-icons/fi'

interface Testimonial {
  id: number
  quote: string
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    quote: 'Thank you for the course, and thank you for your efforts. It was special.'
  },
  {
    id: 2, 
    quote: "Thank you for your efforts. I'm excited to see what's next!"
  },
  {
    id: 3,
    quote: "I truly enjoyed spending time; it was so amazing! We are awaiting the next one, inshallah."
  },
  {
    id: 4,
    quote: "It was literally the best thing I've ever joined. I gained so much knowledge and had a lot of fun! 🙂"
  },
  {
    id: 5,
    quote: "It was awesome! Thanks for everything. Looking forward to what's next."
  },
  {
    id: 6,
    quote: "It was a great experience. Waiting for more to come, inshallah."
  },
  {
    id: 7,
    quote: "Amazing, as expected!"
  }
]

export default function TestimonialsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [isAutoplay, setIsAutoplay] = useState(true)

  useEffect(() => {
    if (!isAutoplay) return
    
    const interval = setInterval(() => {
      nextSlide()
    }, 5000)
    
    return () => clearInterval(interval)
  }, [currentIndex, isAutoplay])

  const nextSlide = () => {
    setDirection(1)
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length)
  }

  const prevSlide = () => {
    setDirection(-1)
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length)
  }

  const handleMouseEnter = () => {
    setIsAutoplay(false)
  }

  const handleMouseLeave = () => {
    setIsAutoplay(true)
  }

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 500 : -500,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -500 : 500,
      opacity: 0,
      scale: 0.9,
      transition: {
        duration: 0.4,
        ease: "easeInOut"
      }
    })
  }

  return (
    <LazyMotion features={domAnimation}>
      <section id="testimonials" className="py-20 bg-primary/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Hear What <span className="text-accent">Participants Are Saying</span>
            </h2>
            <p className="text-gray-300 text-lg">
              Feedback from attendees of our events and workshops.
            </p>
          </motion.div>

          <div 
            className="max-w-4xl mx-auto relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="overflow-hidden relative min-h-[240px] md:min-h-[200px]">
              <AnimatePresence custom={direction} initial={false} mode="wait">
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute w-full"
                >
                  <div className="card p-6 md:p-8 text-center">
                    <div className="mb-6">
                      <FiMessageCircle className="text-accent mx-auto" size={48} />
                    </div>
                    <p className="text-xl text-gray-300 italic mb-6 flex items-center justify-center min-h-[80px]">
                      "{testimonials[currentIndex].quote}"
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <motion.button
                  key={index}
                  className={`w-3 h-3 rounded-full ${index === currentIndex ? 'bg-accent' : 'bg-gray-600'}`}
                  onClick={() => {
                    setDirection(index > currentIndex ? 1 : -1)
                    setCurrentIndex(index)
                  }}
                  whileHover={{ scale: 1.3 }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>

            <motion.button
              className="absolute left-0 top-1/2 -translate-y-1/2 -ml-4 md:-ml-6 text-white bg-primary/70 hover:bg-accent p-2 rounded-full focus:outline-none"
              onClick={prevSlide}
              whileHover={{ scale: 1.1, backgroundColor: "rgba(92, 225, 230, 0.9)" }}
              whileTap={{ scale: 0.9 }}
            >
              <FiChevronLeft size={24} />
            </motion.button>
            <motion.button
              className="absolute right-0 top-1/2 -translate-y-1/2 -mr-4 md:-mr-6 text-white bg-primary/70 hover:bg-accent p-2 rounded-full focus:outline-none"
              onClick={nextSlide}
              whileHover={{ scale: 1.1, backgroundColor: "rgba(92, 225, 230, 0.9)" }}
              whileTap={{ scale: 0.9 }}
            >
              <FiChevronRight size={24} />
            </motion.button>
          </div>
        </div>
      </section>
    </LazyMotion>
  )
}
