'use client'

import React, { useState } from 'react'
import Image from 'next/image'

// Sample gallery data - replace with your actual images
const galleryImages = [
  {
    id: 1,
    src: '/images/gallery/image1.jpg',
    alt: 'Club event 1',
    width: 800,
    height: 600,
  },
  {
    id: 2,
    src: '/images/gallery/image2.jpg',
    alt: 'Club event 2',
    width: 800,
    height: 600,
  },
  {
    id: 3,
    src: '/images/gallery/image3.jpg',
    alt: 'Club event 3',
    width: 800,
    height: 600,
  },
  {
    id: 4,
    src: '/images/gallery/image4.jpg',
    alt: 'Workshop session',
    width: 800,
    height: 600,
  },
  {
    id: 5,
    src: '/images/gallery/image5.jpg',
    alt: 'Team meeting',
    width: 800,
    height: 600,
  },
  {
    id: 6,
    src: '/images/gallery/image6.jpg',
    alt: 'Competition',
    width: 800,
    height: 600,
  },
]

const Gallery = () => {
  const [selectedImage, setSelectedImage] = useState<number | null>(null)

  // Handle opening the image modal
  const openModal = (imageId: number) => {
    setSelectedImage(imageId)
  }

  // Handle closing the image modal
  const closeModal = () => {
    setSelectedImage(null)
  }

  return (
    <section className="py-12 px-4">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">Our Gallery</h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Explore photos from our past events, workshops, and activities.
        </p>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {galleryImages.map((image) => (
            <div 
              key={image.id} 
              className="relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-all cursor-pointer group"
              onClick={() => openModal(image.id)}
            >
              <div className="aspect-w-4 aspect-h-3">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-lg font-medium">
                  View
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Modal for enlarged image view */}
        {selectedImage && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
              <button 
                className="absolute top-4 right-4 text-white text-3xl z-10"
                onClick={closeModal}
              >
                &times;
              </button>
              <div className="bg-white p-2 rounded-lg">
                {galleryImages.find(img => img.id === selectedImage) && (
                  <Image
                    src={galleryImages.find(img => img.id === selectedImage)!.src}
                    alt={galleryImages.find(img => img.id === selectedImage)!.alt}
                    width={galleryImages.find(img => img.id === selectedImage)!.width}
                    height={galleryImages.find(img => img.id === selectedImage)!.height}
                    className="w-full h-auto"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default Gallery
