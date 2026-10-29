'use client'

import { ReactNode } from 'react'
import { motion, AnimatePresence, LazyMotion, domAnimation } from 'framer-motion'
import { pageVariants } from '@/utils/animations'

interface PageTransitionProps {
  children: ReactNode
}

export default function PageTransition({ children }: PageTransitionProps) {
  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence mode="wait">
        <motion.div
          key="page-transition"
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          className="min-h-screen"
          transition={{ 
            type: "tween", 
            ease: "easeInOut",
            duration: 0.4 
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </LazyMotion>
  )
}
