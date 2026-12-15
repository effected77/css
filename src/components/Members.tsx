'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import {
  EnvelopeSimple,
  ShieldCheck,
  Clock,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
} from '@phosphor-icons/react'
import FacebookIcon from '@/components/icons/FacebookIcon'
import { MemberSocials, normalizeSocialUrl } from '@/utils/memberSocials'
import membresData from '../membres.json'
import membersSettingsData from '../members-settings.json'
import { useLanguage } from '@/context/LanguageContext'

// Executive Board (Fallback Main Members: IDs 1, 2, 3, 4 when board is unset)
const MAIN_MEMBER_IDS = [1, 2, 3, 4]

export interface MemberData {
  id: number
  name: string
  email: string
  position?: string
  postion?: string
  description?: string
  image?: string
  board?: 'executive' | 'normal'
  socials?: MemberSocials
}

function MemberSocialLinks({
  socials,
  compact = false,
}: {
  socials?: MemberSocials
  compact?: boolean
}) {
  if (!socials) return null

  const links = [
    {
      key: 'facebook',
      label: 'Facebook',
      href: normalizeSocialUrl(socials.facebook),
      hoverClass: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
      icon: <FacebookIcon className="w-3.5 h-3.5" />,
    },
    {
      key: 'instagram',
      label: 'Instagram',
      href: normalizeSocialUrl(socials.instagram),
      hoverClass: 'hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:border-rose-500 hover:text-white',
      icon: <InstagramLogo size={15} weight="bold" />,
    },
    {
      key: 'twitter',
      label: 'X (Twitter)',
      href: normalizeSocialUrl(socials.twitter),
      hoverClass: 'hover:bg-slate-900 hover:border-slate-900 hover:text-white',
      icon: <XLogo size={14} weight="bold" />,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      href: normalizeSocialUrl(socials.linkedin),
      hoverClass: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white',
      icon: <LinkedinLogo size={15} weight="bold" />,
    },
  ].filter((item) => Boolean(item.href))

  if (links.length === 0) return null

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${compact ? 'mt-2' : ''}`}>
      {links.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          title={item.label}
          aria-label={item.label}
          className={`w-7 h-7 rounded-full border border-slate-200 bg-white/95 text-slate-600 flex items-center justify-center shadow-2xs transition-all duration-200 ${item.hoverClass}`}
        >
          {item.icon}
        </a>
      ))}
    </div>
  )
}

// Clean position string for subtitle display
function formatRole(position: string) {
  if (!position) return 'CSS Member'
  return position.replace(/--/g, '-').replace(/-/g, ' · ').trim()
}

const MEMBER_FALLBACK_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg', '.bmp']

function getMemberPhotoCandidates(id: number, image?: string): string[] {
  const candidates: string[] = []
  if (image && image.trim()) {
    candidates.push(image.trim())
  }
  for (const ext of MEMBER_FALLBACK_EXTENSIONS) {
    candidates.push(`/assets/members/${id}${ext}`)
  }
  for (const ext of MEMBER_FALLBACK_EXTENSIONS) {
    candidates.push(`/images/members/${id}${ext}`)
  }
  return Array.from(new Set(candidates))
}

function MemberPhotoImg({
  id,
  name,
  image,
  className,
  fallbackClassName,
}: {
  id: number
  name: string
  image?: string
  className: string
  fallbackClassName: string
}) {
  const isExplicitlyEmpty = typeof image === 'string' && image.trim() === ''
  const candidates = isExplicitlyEmpty ? [] : getMemberPhotoCandidates(id, image)
  const [candidateIndex, setCandidateIndex] = useState(0)

  useEffect(() => {
    setCandidateIndex(0)
  }, [id, image])

  if (isExplicitlyEmpty || candidateIndex >= candidates.length) {
    return (
      <div className={fallbackClassName}>
        {name.charAt(0)}
      </div>
    )
  }

  return (
    <img
      src={candidates[candidateIndex]}
      alt={name}
      className={className}
      onError={() => setCandidateIndex((prev) => prev + 1)}
      loading="lazy"
    />
  )
}

// Photo component with graceful fallback for Main Member cards
function MainMemberPhoto({ id, name, image }: { id: number; name: string; image?: string }) {
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100 flex items-center justify-center">
      <MemberPhotoImg
        id={id}
        name={name}
        image={image}
        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
        fallbackClassName="w-full h-full flex items-center justify-center bg-slate-200/80 text-ink-heading font-headline font-bold text-4xl"
      />
    </div>
  )
}

// Circular Avatar component with graceful fallback for Other Member grid cells
function OtherMemberAvatar({ id, name, image }: { id: number; name: string; image?: string }) {
  return (
    <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200/90 group-hover:border-accent-dark transition-colors mb-3.5 relative shadow-xs flex items-center justify-center shrink-0">
      <MemberPhotoImg
        id={id}
        name={name}
        image={image}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        fallbackClassName="w-full h-full flex items-center justify-center bg-slate-200 text-ink-heading font-headline font-bold text-xl"
      />
    </div>
  )
}

// Helper to determine border classes for grid cells
function getCellBorderClasses(index: number, total: number) {
  const isMobileLast = index === total - 1
  const isTabletRight = index % 2 === 0 && index < total - 1
  const isTabletLastRow = index >= Math.floor((total - 1) / 2) * 2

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
  const { t } = useLanguage()
  const [members, setMembers] = useState<MemberData[]>(membresData as MemberData[])
  const [membersConfirmed, setMembersConfirmed] = useState<boolean>(
    typeof (membersSettingsData as { members_confirmed?: boolean })?.members_confirmed === 'boolean'
      ? (membersSettingsData as { members_confirmed: boolean }).members_confirmed
      : true
  )

  useEffect(() => {
    fetch('/api/members', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setMembers(data)
        }
      })
      .catch((err) => console.error('Error fetching members live:', err))

    fetch('/api/members/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.members_confirmed === 'boolean') {
          setMembersConfirmed(data.members_confirmed)
        }
      })
      .catch((err) => console.error('Error fetching members settings:', err))
  }, [])

  const validMembers = members.filter((member) => member.name && member.name.trim() !== '')
  const isExecutive = (m: MemberData) =>
    m.board === 'executive' || (m.board !== 'normal' && MAIN_MEMBER_IDS.includes(m.id))
  const mainMembers = validMembers.filter(isExecutive)
  const otherMembers = validMembers.filter((m) => !isExecutive(m))

  return (
    <section
      id="members"
      className="py-20 md:py-28 bg-white relative border-t border-divider overflow-hidden overflow-x-clip scroll-mt-20 md:scroll-mt-24"
    >
      <span id="team" className="sr-only scroll-mt-20 md:scroll-mt-24" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-mono font-semibold tracking-wider uppercase mb-3">
            <ShieldCheck size={14} className="text-cyan-700" weight="fill" />
            <span>{t('members.eyebrow')}</span>
          </div>

          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4"
          >
            {t('members.title')}
          </motion.h2>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-base sm:text-lg text-ink-body leading-relaxed"
          >
            {t('members.subtitle', 'The student organizers, mentors, and administrators behind every workshop, bootcamp, and community sprint at the University of Saida Dr. Moulay Tahar.')}
          </motion.p>
        </div>

        {!membersConfirmed || validMembers.length === 0 ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl mx-auto rounded-3xl bg-slate-50 border border-slate-200/90 p-10 sm:p-12 text-center shadow-xs"
          >
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 text-cyan-700 flex items-center justify-center mx-auto mb-4 shadow-2xs">
              <Clock size={28} weight="duotone" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-headline text-ink-heading mb-2">
              {t('members.unconfirmed', 'Members have not been confirmed yet.')}
            </h3>
            <p className="text-sm sm:text-base text-ink-body max-w-md mx-auto leading-relaxed">
              {t(
                'members.unconfirmed_sub',
                'The official team roster for the current term will be published here once finalized by the club board.'
              )}
            </p>
          </motion.div>
        ) : (
          <>
            {/* PART 1: Main Members (Executive Board) */}
            {mainMembers.length > 0 && (
              <div className="mb-16 sm:mb-20">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-headline font-bold text-[#0e1e2e] uppercase tracking-wider">
                    {t('members.exec_board')}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {mainMembers.map((member, index) => {
                    const role = member.position || member.postion || 'CSS Member'
                    return (
                      <motion.div
                        key={member.id}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.08, duration: 0.4 }}
                        className="group relative rounded-3xl overflow-hidden bg-slate-100/90 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-end"
                      >
                        {/* Photo area */}
                        <MainMemberPhoto id={member.id} name={member.name} image={member.image} />

                        {/* Overlapping Bottom Capsule Badge */}
                        <div className="absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 z-10">
                          <a
                            href={`mailto:${member.email}`}
                            title={`Email ${member.name} (${member.email})`}
                            className="block bg-white rounded-3xl py-2.5 px-4 text-center border-2 border-slate-900 shadow-sm group-hover:border-accent-dark group-hover:shadow-md transition-all duration-300"
                          >
                            <h3 className="font-bold font-headline text-ink-heading text-sm sm:text-base leading-tight truncate">
                              {member.name}
                            </h3>
                            <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                              {formatRole(role)}
                            </p>
                            {member.email && (
                              <p className="text-[11px] font-mono text-cyan-700 break-all mt-1">
                                {member.email}
                              </p>
                            )}
                          </a>
                          <MemberSocialLinks socials={member.socials} compact />
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* PART 2: Other Members (Club Leads & Active Members) */}
            {otherMembers.length > 0 && (
              <div className="mt-8">
                <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
                  <h3 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading tracking-tight mb-2">
                    {t('members.active_roster')}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-body">
                    {t('members.roster_subtitle', 'Dedicated student organizers, developers, and designers across the Faculty of MIT.')}
                  </p>
                </div>

                {/* Large Card Container */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="relative rounded-[2.5rem] sm:rounded-[3rem] bg-[#0e7490] p-[2.5px] shadow-sm overflow-hidden"
                >
                  <div className="bg-white rounded-t-[2.35rem] sm:rounded-t-[2.85rem] rounded-b-[2rem] sm:rounded-b-[2.5rem] overflow-hidden">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                      {otherMembers.map((member, index) => {
                        const role = member.position || member.postion || 'CSS Member'
                        const borderClasses = getCellBorderClasses(index, otherMembers.length)
                        return (
                          <div
                            key={member.id}
                            className={`p-6 sm:p-7 flex flex-col items-center text-center justify-between group hover:bg-slate-50/70 transition-colors ${borderClasses}`}
                          >
                            <OtherMemberAvatar id={member.id} name={member.name} image={member.image} />

                            <div className="w-full">
                              <h4 className="font-bold font-headline text-ink-heading text-sm sm:text-base group-hover:text-accent-dark transition-colors mb-1 truncate px-1">
                                {member.name}
                              </h4>
                              <p className="text-xs text-slate-500 font-medium mb-3 truncate px-1">
                                {formatRole(role)}
                              </p>
                              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4 text-center">
                                {member.description}
                              </p>
                            </div>

                            <div className="w-full flex flex-col items-center gap-2.5 mt-auto">
                              {member.email && (
                                <a
                                  href={`mailto:${member.email}`}
                                  className="inline-flex items-center justify-center gap-1.5 text-xs font-mono text-cyan-700 hover:text-cyan-900 transition-colors max-w-full"
                                >
                                  <EnvelopeSimple size={15} className="shrink-0" />
                                  <span className="break-all">{member.email}</span>
                                </a>
                              )}
                              <MemberSocialLinks socials={member.socials} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
