'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { CaretLeft, CaretRight, X, ArrowsOut } from '@phosphor-icons/react'

const galleryImages = [
  {
    id: 1,
    src: '/assets/welcome_day_2024_11_04/photo_2025-04-25_15-15-30.jpg',
    alt: 'CSSC Welcome Day launch in the lecture hall',
    title: 'Welcome Day 2024',
    category: 'Community',
  },
  {
    id: 2,
    src: '/assets/c_workshop_2024_12_12/photo_2025-04-25_16-04-00.jpg',
    alt: 'C programming hands-on lab session',
    title: 'C Programming Lab',
    category: 'Workshops',
  },
  {
    id: 3,
    src: '/assets/c_workshop_2024_12_12/photo_2025-04-25_16-04-37.jpg',
    alt: 'Mentoring and live code review',
    title: 'Hands-on Mentoring',
    category: 'Learning',
  },
  {
    id: 4,
    src: '/assets/welcome_day_2024_11_04/photo_2025-04-25_15-16-11.jpg',
    alt: 'Club introduction and tech roadmap session',
    title: 'CSSC Launch Session',
    category: 'Community',
  },
  {
    id: 5,
    src: '/assets/web_template_2025_01_21/photo_2025-04-25_15-57-38.jpg',
    alt: 'Frontend web development capstone lab',
    title: 'Frontend Web Bootcamp',
    category: 'Bootcamps',
  },
  {
    id: 6,
    src: '/assets/django_bootcamp_2025_04_15/photo_2025-04-25_00-11-09.jpg',
    alt: 'Django full-stack development lab',
    title: 'Django Backend Bootcamp',
    category: 'Bootcamps',
  },
]

export default function Gallery() {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null)
  const shouldReduceMotion = useReducedMotion()

  const openModal = (index: number) => {
    setSelectedImageIndex(index)
  }

  const closeModal = () => {
    setSelectedImageIndex(null)
  }

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex - 1 + galleryImages.length) % galleryImages.length)
    }
  }

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex + 1) % galleryImages.length)
    }
  }

  return (
    <section id="gallery" className="py-20 md:py-28 bg-white relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Pure vertical stack, NO generic eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            Campus Life &{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">Gallery</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body leading-relaxed">
            Snapshots from our workshops, bootcamps, and community events at the Faculty of MIT.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryImages.map((image, index) => {
            return (
              <motion.div
                key={image.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06, duration: 0.4 }}
                onClick={() => openModal(index)}
                className="group relative overflow-hidden rounded-2xl bg-base border border-divider cursor-pointer shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 aspect-[4/3]"
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Refined Glass Bottom Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/90 via-[#0e1e2e]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-accent text-[11px] font-semibold uppercase tracking-wider mb-1 block">
                        {image.category}
                      </span>
                      <h3 className="text-white text-base font-bold font-headline">
                        {image.title}
                      </h3>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-accent">
                      <ArrowsOut size={16} weight="bold" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImageIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#0e1e2e]/90 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6"
            onClick={closeModal}
          >
            {/* Close Button */}
            <button
              className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 border border-white/20 p-2.5 rounded-xl transition-colors z-20"
              onClick={closeModal}
              aria-label="Close photo preview"
            >
              <X size={20} weight="bold" />
            </button>

            {/* Prev Button */}
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-white/10 hover:bg-accent hover:text-navy border border-white/20 p-3 rounded-xl transition-all z-20"
              onClick={prevImage}
              aria-label="Previous photo"
            >
              <CaretLeft size={22} weight="bold" />
            </button>

            {/* Next Button */}
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-white/10 hover:bg-accent hover:text-navy border border-white/20 p-3 rounded-xl transition-all z-20"
              onClick={nextImage}
              aria-label="Next photo"
            >
              <CaretRight size={22} weight="bold" />
            </button>

            {/* Content Stage */}
            <div
              className="relative max-w-5xl max-h-[85vh] w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={galleryImages[selectedImageIndex].src}
                alt={galleryImages[selectedImageIndex].alt}
                className="max-w-full max-h-[75vh] object-contain rounded-xl border border-white/20 shadow-2xl"
              />
              <div className="mt-4 text-center">
                <span className="text-accent text-xs font-semibold uppercase tracking-wider">
                  {galleryImages[selectedImageIndex].category}
                </span>
                <h4 className="text-white text-lg font-bold font-headline mt-1">
                  {galleryImages[selectedImageIndex].title}
                </h4>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
