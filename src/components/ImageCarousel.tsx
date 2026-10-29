'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiChevronLeft, FiChevronRight, FiMaximize } from 'react-icons/fi'
import Image from 'next/image'

interface ImageCarouselProps {
  images: string[]
}

export default function ImageCarousel({ images }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  if (!images.length) {
    return (
      <div className="w-full rounded-lg bg-primary/50 flex items-center justify-center h-40 sm:h-56 md:h-64">
        <p className="text-gray-300">No images available for this event</p>
      </div>
    )
  }

  const previousSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-lg sm:rounded-lg">
        {/* Main carousel */}
        <div className="relative w-full aspect-[3/5] sm:aspect-[4/3] md:aspect-[16/9] bg-primary/30 overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="relative h-full w-full flex items-center justify-center bg-primary/20">
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={images[currentIndex]}
                    alt={`Event image ${currentIndex + 1}`}
                    className="w-full h-full object-cover max-h-full"
                    onClick={() => openLightbox(currentIndex)}
                  />
                </div>
              </div>
              <button 
                onClick={() => openLightbox(currentIndex)}
                className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 bg-black/50 text-white p-1.5 sm:p-2 rounded-full"
                aria-label="Open fullscreen"
              >
                <FiMaximize className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </motion.div>
          </AnimatePresence>

          {/* Navigation buttons */}
          <button
            onClick={previousSlide}
            className="absolute left-2 sm:left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 sm:p-2 rounded-full"
            aria-label="Previous image"
          >
            <FiChevronLeft size={24} className="sm:w-6 sm:h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 sm:right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 sm:p-2 rounded-full"
            aria-label="Next image"
          >
            <FiChevronRight size={24} className="sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Simplified dot indicators for navigation */}
        <div className="mt-4 sm:mt-6">
          <div className="flex justify-center">
              <div className="flex items-center gap-3 sm:gap-3">
              {images.map((_, index) => (
                <button 
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className="relative focus:outline-none group"
                  aria-label={`Go to image ${index + 1}`}
                >
                  <div 
                    className={`w-3 h-3 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${index === currentIndex 
                      ? 'bg-accent scale-125' 
                      : 'bg-gray-500 hover:bg-gray-400 group-hover:scale-110'}`}
                  />
                  {index === currentIndex && (
                    <div className="absolute -inset-1 bg-accent/20 rounded-full animate-pulse"></div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white text-2xl"
            aria-label="Close lightbox"
          >
            ✕
          </button>
          <div className="relative h-[80vh] sm:h-[80vh] w-[95vw] sm:w-[90vw] flex items-center justify-center">
            <img
              src={images[lightboxIndex]}
              alt={`Event image ${lightboxIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />
          </div>
          <button
            onClick={() => setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1.5 sm:p-2 rounded-full"
            aria-label="Previous image"
          >
            <FiChevronLeft size={24} className="sm:w-8 sm:h-8" />
          </button>
          <button
            onClick={() => setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1.5 sm:p-2 rounded-full"
            aria-label="Next image"
          >
            <FiChevronRight size={24} className="sm:w-8 sm:h-8" />
          </button>
        </div>
      )}
    </>
  )
}
