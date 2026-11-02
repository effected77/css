'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { EnvelopeSimple, MagnifyingGlass } from '@phosphor-icons/react'
import membresData from '../membres.json'

const validMembers = membresData.filter((member) => member.name.trim() !== '')

export default function Members() {
  const [searchQuery, setSearchQuery] = useState('')
  const shouldReduceMotion = useReducedMotion()

  const filteredMembers = validMembers.filter((m) => {
    const query = searchQuery.toLowerCase()
    return (
      m.name.toLowerCase().includes(query) ||
      m.position.toLowerCase().includes(query) ||
      m.description.toLowerCase().includes(query)
    )
  })

  return (
    <section id="members" className="py-20 md:py-28 bg-base relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Pure vertical stack, NO generic eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            The Core{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">Team</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body leading-relaxed">
            The student organizers, mentors, and administrators behind every workshop, bootcamp, and community sprint.
          </p>

          {/* Quick Filter Input */}
          <div className="mt-8 max-w-md mx-auto relative">
            <MagnifyingGlass
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="text"
              placeholder="Search by name, role, or interest..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-divider text-sm text-ink-heading placeholder:text-ink-muted focus:border-accent-dark focus:outline-none focus:ring-1 focus:ring-accent-dark transition-colors shadow-xs"
            />
          </div>
        </div>

        {/* Member Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMembers.map((member, index) => (
            <motion.div
              key={member.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (index % 8) * 0.04, duration: 0.3 }}
              className="rounded-2xl bg-white border border-divider p-6 flex flex-col items-center text-center justify-between hover:border-slate-400 hover:shadow-md transition-all duration-300 group shadow-xs"
            >
              <div className="w-full flex flex-col items-center">
                {/* Avatar Stage */}
                <div className="w-24 h-24 rounded-full overflow-hidden bg-base border-2 border-divider group-hover:border-accent transition-colors mb-4 relative flex items-center justify-center">
                  <Image
                    src={`/images/members/${member.id}.jpg`}
                    alt={member.name}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      if (target.parentElement) {
                        target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-base text-ink-heading font-headline font-bold text-xl">${member.name.charAt(
                          0
                        )}</div>`
                      }
                    }}
                  />
                </div>

                {/* Name & Role */}
                <h3 className="text-base font-bold font-headline text-ink-heading group-hover:text-accent-dark transition-colors mb-1 line-clamp-1">
                  {member.name}
                </h3>
                <span className="text-xs font-semibold text-accent-dark mb-3 block line-clamp-1">
                  {member.position.replace(/[--]/g, '-')}
                </span>

                {/* Bio */}
                <p className="text-xs text-ink-body leading-relaxed line-clamp-3 mb-4">
                  {member.description.replace(/[--]/g, '-')}
                </p>
              </div>

              {/* Action Contact */}
              <div className="pt-3 border-t border-divider w-full flex justify-center">
                <a
                  href={`mailto:${member.email}`}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink-heading font-medium transition-colors"
                  title={`Email ${member.name}`}
                >
                  <EnvelopeSimple size={15} weight="bold" />
                  <span>Connect</span>
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
