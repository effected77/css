'use client'

import { ReactNode, useRef } from 'react'
import { motion, useInView } from 'framer-motion'

type ScrollAnimationWrapperProps = {
  children: ReactNode
  animation?: 'fadeUp' | 'fadeLeft' | 'fadeRight' | 'scale' | 'none'
  delay?: number
  className?: string
  threshold?: number
  once?: boolean
  duration?: number
}

export default function ScrollAnimationWrapper({
  children,
  animation = 'fadeUp',
  delay = 0,
  className = '',
  threshold = 0.1,
  once = true,
  duration = 0.6,
}: ScrollAnimationWrapperProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { amount: threshold, once })

  const variants = {
    hidden: {
      opacity: 0,
      y: animation === 'fadeUp' ? 30 : 0,
      x: animation === 'fadeLeft' ? -30 : animation === 'fadeRight' ? 30 : 0,
      scale: animation === 'scale' ? 0.9 : 1,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      transition: {
        duration,
        delay,
        ease: 'easeOut',
      },
    },
  }

  if (animation === 'none') {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  )
}
