'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import {
  EnvelopeSimple,
  LinkedinLogo,
  GithubLogo,
  DiscordLogo,
} from '@phosphor-icons/react'
import membresData from '../membres.json'

// Executive Board (Main Members: IDs 1, 2, 3, 4) displayed in Pic 1 style
const MAIN_MEMBER_IDS = [1, 2, 3, 4]

const validMembers = membresData.filter((member) => member.name.trim() !== '')
const mainMembers = validMembers.filter((m) => MAIN_MEMBER_IDS.includes(m.id))
const otherMembers = validMembers.filter((m) => !MAIN_MEMBER_IDS.includes(m.id))

// Clean position string for subtitle display
function formatRole(position: string) {
  return position.replace(/--/g, '-').replace(/-/g, '·').trim()
}

// Photo component with graceful fallback for Main Member cards (Pic 1 style)
function MainMemberPhoto({ id, name }: { id: number; name: string }) {
  const [hasError, setHasError] = useState(false)

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100 flex items-center justify-center">
      {!hasError ? (
        <Image
          src={`/images/members/${id}.jpg`}
          alt={name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-200/80 text-ink-heading font-headline font-bold text-4xl">
          {name.charAt(0)}
        </div>
      )}
    </div>
  )
}

// Circular Avatar component with graceful fallback for Other Member grid cells (Pic 2 style)
function OtherMemberAvatar({ id, name }: { id: number; name: string }) {
  const [hasError, setHasError] = useState(false)

  return (
    <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200/90 group-hover:border-accent-dark transition-colors mb-3.5 relative shadow-xs flex items-center justify-center shrink-0">
      {!hasError ? (
        <Image
          src={`/images/members/${id}.jpg`}
          alt={name}
          width={80}
          height={80}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-200 text-ink-heading font-headline font-bold text-xl">
          {name.charAt(0)}
        </div>
      )}
    </div>
  )
}

// Responsive border dividers for Pic 2 unified grid
function getCellBorderClasses(index: number, total: number) {
  // Mobile (1 col)
  const isMobileLast = index === total - 1

  // Tablet (2 cols)
  const isTabletRight = index % 2 === 0 && index < total - 1
  const isTabletLastRow = index >= Math.floor((total - 1) / 2) * 2

  // Desktop (4 cols)
  const isDesktopRight = (index + 1) % 4 !== 0 && index < total - 1
  const isDesktopLastRow = index >= Math.floor((total - 1) / 4) * 4

  return [
    !isMobileLast ? 'border-b border-slate-200/80' : '',
    isTabletRight ? 'sm:border-r sm:border-slate-200/80' : 'sm:border-r-0',
    !isTabletLastRow ? 'sm:border-b sm:border-slate-200/80' : 'sm:border-b-0',
    isDesktopRight ? 'lg:border-r lg:border-slate-200/80' : 'lg:border-r-0',
    !isDesktopLastRow ? 'lg:border-b lg:border-slate-200/80' : 'lg:border-b-0',
  ]
    .filter(Boolean)
    .join(' ')
}

export default function Members() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="members"
      className="py-20 md:py-28 bg-white relative border-t border-divider overflow-hidden overflow-x-clip scroll-mt-20 md:scroll-mt-24"
    >
      <span id="team" className="sr-only scroll-mt-20 md:scroll-mt-24" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Clean title + subtitle, NO search bar */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4"
          >
            The Core{' '}
            <span className="relative inline-block text-ink-heading">
              <span>Team</span>
              {/* Organic hand-drawn brush curve in site blue */}
              <svg
                className="absolute -bottom-2 left-0 w-full h-3 text-accent-dark overflow-visible"
                viewBox="0 0 220 14"
                fill="none"
                preserveAspectRatio="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 9.5C50 4 110 3.5 216 8.5"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h2>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-base sm:text-lg text-ink-body leading-relaxed"
          >
            The student organizers, mentors, and administrators behind every workshop, bootcamp, and community sprint.
          </motion.p>
        </div>

        {/* PART 1: Main Members (Executive Board) - Styled matching Pic 1 with outline border */}
        <div className="mb-16 sm:mb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mainMembers.map((member, index) => (
              <motion.div
                key={member.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className="group relative rounded-3xl overflow-hidden bg-slate-100/90 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-end"
              >
                {/* Photo area */}
                <MainMemberPhoto id={member.id} name={member.name} />

                {/* Overlapping Bottom Capsule Badge matching Pic 1 with crisp outline border */}
                <div className="absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 z-10">
                  <a
                    href={`mailto:${member.email}`}
                    title={`Email ${member.name} (${member.email})`}
                    className="block bg-white rounded-full py-2.5 px-4 text-center border-2 border-slate-900 shadow-sm group-hover:border-accent-dark group-hover:shadow-md transition-all duration-300"
                  >
                    <h3 className="font-bold font-headline text-ink-heading text-sm sm:text-base leading-tight truncate">
                      {member.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                      {formatRole(member.position)}
                    </p>
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* PART 2: Other Members (Club Leads & Coordinators) - Styled matching Pic 2 with curved U-cradle bottom */}
        <div className="mt-8">
          {/* Subtitle intro matching Pic 2 styling */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <h3 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading tracking-tight mb-2">
              Club Leads &amp; Coordinators
            </h3>
            <p className="text-sm sm:text-base text-ink-body">
              Work with dedicated student organizers, developers, and designers across the university.
            </p>
          </div>

          {/* Unified Large Card Container: Monolithic blue cradle matching ref shape seamlessly */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative rounded-[2.5rem] sm:rounded-[3rem] bg-[#0e7490] p-[2.5px] shadow-sm overflow-hidden"
          >
            {/* Inner White Grid Card with rounded bottom corners matching ref */}
            <div className="bg-white rounded-t-[2.35rem] sm:rounded-t-[2.85rem] rounded-b-[2rem] sm:rounded-b-[2.5rem] overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {otherMembers.map((member, index) => {
                  const borderClasses = getCellBorderClasses(index, otherMembers.length)
                  return (
                    <div
                      key={member.id}
                      className={`p-6 sm:p-7 flex flex-col items-center text-center justify-between group hover:bg-slate-50/70 transition-colors ${borderClasses}`}
                    >
                      {/* Avatar */}
                      <OtherMemberAvatar id={member.id} name={member.name} />

                      {/* Name & Role */}
                      <div className="w-full">
                        <h4 className="font-bold font-headline text-ink-heading text-sm sm:text-base group-hover:text-accent-dark transition-colors mb-1 truncate px-1">
                          {member.name}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mb-3.5 truncate px-1">
                          {formatRole(member.position)}
                        </p>
                      </div>

                      {/* Social / Connect icons row matching Pic 2 */}
                      <div className="flex items-center justify-center gap-3.5 text-slate-400">
                        <a
                          href={`mailto:${member.email}`}
                          className="hover:text-accent-dark hover:scale-115 transition-all p-1"
                          title={`Email ${member.name}`}
                          aria-label={`Email ${member.name}`}
                        >
                          <EnvelopeSimple size={18} weight="bold" />
                        </a>
                        <a
                          href="https://linkedin.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-accent-dark hover:scale-115 transition-all p-1"
                          title="LinkedIn Profile"
                          aria-label={`${member.name} on LinkedIn`}
                        >
                          <LinkedinLogo size={18} weight="bold" />
                        </a>
                        <a
                          href="https://github.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-accent-dark hover:scale-115 transition-all p-1"
                          title="GitHub Profile"
                          aria-label={`${member.name} on GitHub`}
                        >
                          <GithubLogo size={18} weight="bold" />
                        </a>
                        <a
                          href="https://discord.gg"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-accent-dark hover:scale-115 transition-all p-1"
                          title="Discord Community"
                          aria-label={`${member.name} on Discord`}
                        >
                          <DiscordLogo size={18} weight="bold" />
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Seamless Bottom Shelf: Shares the exact same outer blue surface */}
            <div className="py-4 px-6 text-center text-white text-xs sm:text-sm font-medium tracking-wide flex items-center justify-center gap-2">
              <span>
                We&apos;re always looking for passionate creators ready to shape the future.
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
