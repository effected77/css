'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretLeft, CaretRight, ArrowsOut, X } from '@phosphor-icons/react'
import { isVideoMedia } from '@/utils/media'

interface ImageCarouselProps {
  images: string[]
}

export default function ImageCarousel({ images }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  if (!images || !images.length) {
    return (
      <div className="w-full rounded-xl bg-base border border-divider flex items-center justify-center h-48">
        <p className="text-xs text-ink-muted">No images available for this session</p>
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
      <div className="relative overflow-hidden rounded-xl border border-divider bg-black">
        {/* Main Stage */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-black">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 flex items-center justify-center bg-black"
            >
              {isVideoMedia(images[currentIndex]) ? (
                <video
                  src={images[currentIndex]}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                  aria-label={`Session video ${currentIndex + 1}`}
                />
              ) : (
                <img
                  src={images[currentIndex]}
                  alt={`Session image ${currentIndex + 1}`}
                  className="w-full h-full object-contain cursor-pointer"
                  onClick={() => openLightbox(currentIndex)}
                />
              )}

              <button
                onClick={() => openLightbox(currentIndex)}
                className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md text-ink-heading hover:bg-white p-2 rounded-lg border border-divider transition-colors shadow-xs"
                aria-label="Expand media"
              >
                <ArrowsOut size={16} weight="bold" />
              </button>
            </motion.div>
          </AnimatePresence>

          {/* Nav Controls */}
          {images.length > 1 && (
            <>
              <button
                onClick={previousSlide}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-md text-ink-heading hover:bg-white p-2 rounded-lg border border-divider transition-colors shadow-xs"
                aria-label="Previous media"
              >
                <CaretLeft size={18} weight="bold" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-md text-ink-heading hover:bg-white p-2 rounded-lg border border-divider transition-colors shadow-xs"
                aria-label="Next media"
              >
                <CaretRight size={18} weight="bold" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail Navigation Strip */}
        {images.length > 1 && (
          <div className="p-3 bg-white border-t border-divider flex items-center justify-between">
            <span className="text-xs text-ink-muted font-mono font-medium">
              {currentIndex + 1} / {images.length}
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-7 h-7 rounded-md overflow-hidden border transition-all shrink-0 ${
                    idx === currentIndex
                      ? 'border-navy ring-1 ring-navy'
                      : 'border-divider opacity-60 hover:opacity-100'
                  }`}
                  aria-label={`Slide to media ${idx + 1}`}
                >
                  {isVideoMedia(img) ? (
                    <video src={img} muted preload="metadata" className="w-full h-full object-cover" />
                  ) : (
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-[#0e1e2e]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 border border-white/20 p-2.5 rounded-xl transition-colors"
            aria-label="Close lightbox"
          >
            <X size={20} weight="bold" />
          </button>

          <div className="relative max-h-[85vh] max-w-5xl w-full flex items-center justify-center">
            {isVideoMedia(images[lightboxIndex]) ? (
              <video
                src={images[lightboxIndex]}
                controls
                playsInline
                preload="metadata"
                className="max-w-full max-h-[80vh] object-contain rounded-xl border border-white/20 shadow-2xl"
                aria-label={`Event video ${lightboxIndex + 1}`}
              />
            ) : (
              <img
                src={images[lightboxIndex]}
                alt={`Event photo ${lightboxIndex + 1}`}
                className="max-w-full max-h-[80vh] object-contain rounded-xl border border-white/20 shadow-2xl"
              />
            )}
          </div>

          {images.length > 1 && (
            <>
              <button
                onClick={() =>
                  setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 border border-white/20 text-white hover:bg-accent hover:text-navy p-3 rounded-xl transition-colors"
                aria-label="Previous media"
              >
                <CaretLeft size={22} weight="bold" />
              </button>
              <button
                onClick={() =>
                  setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 border border-white/20 text-white hover:bg-accent hover:text-navy p-3 rounded-xl transition-colors"
                aria-label="Next media"
              >
                <CaretRight size={22} weight="bold" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}
