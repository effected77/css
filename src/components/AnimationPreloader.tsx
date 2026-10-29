'use client'

import { useEffect } from 'react'
import { domAnimation, LazyMotion, m } from 'framer-motion'

/**
 * This component preloads animations to reduce layout shifts and improve performance.
 * It's invisible to users but helps with animation performance.
 */
export default function AnimationPreloader() {
  useEffect(() => {
    // Preload animation features
    const preloadFeatures = async () => {
      // We don't need to call domAnimation as it's not callable
      // Just preload CSS styles for common animations
    }
    
    preloadFeatures()
    
    // Prepare animation variants ahead of time
    const preAnimStyles = document.createElement('style')
    preAnimStyles.textContent = `
      .preload-fade-up {
        opacity: 0;
        transform: translateY(20px);
      }
      .preload-fade-down {
        opacity: 0;
        transform: translateY(-20px);
      }
      .preload-fade-left {
        opacity: 0;
        transform: translateX(-20px);
      }
      .preload-fade-right {
        opacity: 0;
        transform: translateX(20px);
      }
      .preload-scale {
        opacity: 0;
        transform: scale(0.95);
      }
    `
    document.head.appendChild(preAnimStyles)
    
    return () => {
      document.head.removeChild(preAnimStyles)
    }
  }, [])

  return (
    <LazyMotion features={domAnimation} strict>
      {/* Hidden animations to prime the animation system */}
      <div style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}>
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 0, y: 20 }}
        />
        <m.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 0, x: 20 }}
        />
        <m.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 0, scale: 0.9 }}
        />
      </div>
    </LazyMotion>
  )
}
