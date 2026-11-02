'use client'

import { motion, LazyMotion, domAnimation } from 'framer-motion'
import { ChatCircleText } from '@phosphor-icons/react'
import Link from 'next/link'
import ScrollAnimationWrapper from './ScrollAnimationWrapper'

export default function Feedback() {
  return (
    <LazyMotion features={domAnimation}>
      <section id="feedback" className="py-20 bg-primary/50">
        <div className="container mx-auto px-4">
          <ScrollAnimationWrapper
            animation="fadeUp"
            className="text-center max-w-3xl mx-auto mb-16"
            threshold={0.2}
          >
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Member <span className="text-accent">Feedback</span>
          </h2>
          <p className="text-gray-300 text-lg">
            Our community thrives on continuous improvement and collaboration. We value the input of all our members and participants.
          </p>
          </ScrollAnimationWrapper>

          <ScrollAnimationWrapper
            animation="scale"
            className="card p-8 text-center"
            threshold={0.1}
            delay={0.2}
          >
            <motion.div 
              className="mb-8"
              whileHover={{ 
                rotate: [0, 10, -10, 0],
                transition: { duration: 0.5 }
              }}
            >
              <ChatCircleText className="text-accent mx-auto" size={48} weight="duotone" />
            </motion.div>
          <p className="text-xl text-gray-300 italic mb-8">
            "Our club is built on the experiences and insights of our members. Your feedback helps us create better events, workshops, and opportunities for everyone."
          </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Link href="/testimonials" className="btn btn-accent inline-block">
                Read Member Experiences
              </Link>
            </motion.div>
          </ScrollAnimationWrapper>
        </div>
      </section>
    </LazyMotion>
  )
}
