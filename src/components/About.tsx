'use client'

import { motion, LazyMotion, domAnimation } from 'framer-motion'
import { FiCode, FiUsers, FiAward, FiBookOpen } from 'react-icons/fi'
import { staggerContainer, staggerItem } from '@/utils/animations'
import ScrollAnimationWrapper from './ScrollAnimationWrapper'

const features = [
  {
    icon: FiCode,
    title: 'Hands-on Learning',
    description: 'Practical workshops and coding sessions to build real-world skills',
  },
  {
    icon: FiUsers,
    title: 'Community',
    description: 'Connect with like-minded students and industry professionals',
  },
  {
    icon: FiAward,
    title: 'Competitions',
    description: 'Participate in hackathons and coding competitions',
  },
  {
    icon: FiBookOpen,
    title: 'Resources',
    description: 'Access to learning materials, mentorship, and career guidance',
  },
]

export default function About() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-12 md:py-20 bg-primary/50">
        <div className="container mx-auto px-4">
          <ScrollAnimationWrapper 
            animation="fadeUp" 
            className="text-center max-w-3xl mx-auto mb-16"
            threshold={0.2}
          >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            Why Join <span className="text-accent">CSSC</span>?
          </h2>
          <p className="text-gray-300 text-base sm:text-lg px-3 sm:px-0">
            We're more than just a club - we're a community of passionate tech
            enthusiasts working together to learn, grow, and create amazing things.
          </p>
          </ScrollAnimationWrapper>

          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={staggerItem}
              custom={index}
              className="card text-center group"
              whileHover={{
                y: -5,
                scale: 1.02,
                boxShadow: "0px 10px 25px rgba(0,0,0,0.2)",
                transition: { duration: 0.3, type: "spring" }
              }}
            >
              <motion.div 
                className="inline-block p-4 rounded-full bg-accent/10 text-accent mb-4 group-hover:bg-accent group-hover:text-primary transition-colors"
                whileHover={{ 
                  rotate: 180,
                  scale: 1.1,
                  transition: { duration: 0.3, type: "spring", stiffness: 200 }
                }}
              >
                <feature.icon size={24} />
              </motion.div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-300 text-sm sm:text-base">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
        </div>
      </section>
    </LazyMotion>
  )
}
