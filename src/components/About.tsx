'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'

export default function About() {
  const shouldReduceMotion = useReducedMotion()
  const { t } = useLanguage()

  const features = [
    {
      title: t('about.feature1_title', 'Hands-on Learning'),
      description: t('about.feature1_desc', 'Practical workshops and coding sessions to build real-world skills'),
    },
    {
      title: t('about.feature2_title', 'Community'),
      description: t('about.feature2_desc', 'Connect with like-minded students and industry professionals'),
    },
    {
      title: t('about.feature3_title', 'Competitions'),
      description: t('about.feature3_desc', 'Participate in hackathons and coding competitions'),
    },
    {
      title: t('about.feature4_title', 'Resources'),
      description: t('about.feature4_desc', 'Access to learning materials, mentorship, and career guidance'),
    },
  ]

  return (
    <section id="about" className="py-20 md:py-24 bg-white relative scroll-mt-20 md:scroll-mt-24 overflow-x-clip">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Original Site Copy */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline tracking-tight text-ink-heading mb-4"
          >
            {t('about.why_join', 'Why Join')}{' '}
            <span className="relative inline-block text-ink-heading">
              <span>CSSC</span>
              {/* Organic brush curve in site blue */}
              <svg
                className="absolute -bottom-2.5 left-0 w-full h-3.5 text-accent-dark overflow-visible"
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
            ?
          </motion.h2>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-base sm:text-lg text-ink-body leading-relaxed max-w-2xl mx-auto"
          >
            {t('about.lead', "We're more than just a club — we're a community of passionate tech enthusiasts working together to learn, grow, and create amazing things.")}
          </motion.p>
        </div>

        {/* 4 Cards: Wider Proportions, Decreased Length, Larger & Broader Illustrations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          {/* ================= CARD 1: Hands-on Learning ================= */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="relative rounded-3xl bg-[#f8fafc] border border-slate-200/90 flex flex-col justify-between overflow-hidden shadow-xs min-h-[385px] sm:min-h-[395px] lg:min-h-[405px]"
          >
            {/* Top Text Content */}
            <div className="p-6 sm:p-7 pb-0 relative z-10">
              <h3 className="font-headline font-bold text-xl text-ink-heading mb-2 tracking-tight">
                {features[0].title}
              </h3>
              <p className="text-sm text-ink-body leading-relaxed">
                {features[0].description}
              </p>
            </div>

            {/* Bottom Graphic: Developer Terminal (Wider & scaled to fill bottom) */}
            <div className="relative w-full h-56 sm:h-60 lg:h-64 mt-auto overflow-hidden rounded-b-3xl flex items-end justify-center pointer-events-none select-none px-2 sm:px-3">
              <svg
                viewBox="0 0 320 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto max-h-[220px]"
                preserveAspectRatio="xMidYMax meet"
              >
                {/* Back Offset Cyan Frame */}
                <rect
                  x="20"
                  y="16"
                  width="288"
                  height="220"
                  rx="20"
                  fill="#cffafe"
                  stroke="#0e1e2e"
                  strokeWidth="3.2"
                />

                {/* Primary Foreground White Terminal */}
                <rect
                  x="8"
                  y="26"
                  width="288"
                  height="220"
                  rx="20"
                  fill="#ffffff"
                  stroke="#0e1e2e"
                  strokeWidth="3.2"
                />

                {/* Window Header Bar */}
                <line x1="8" y1="64" x2="296" y2="64" stroke="#0e1e2e" strokeWidth="3" />
                <circle cx="30" cy="45" r="5.5" fill="#0e1e2e" />
                <circle cx="48" cy="45" r="5.5" fill="#5ce1e6" stroke="#0e1e2e" strokeWidth="2" />
                <circle cx="66" cy="45" r="5.5" fill="#cffafe" stroke="#0e1e2e" strokeWidth="2" />

                {/* Command Prompt */}
                <path
                  d="M 30 90 L 41 99 L 30 108"
                  stroke="#0e1e2e"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="50" y="96" width="16" height="4.5" fill="#0e1e2e" />
                <rect x="75" y="92" width="105" height="13" rx="6.5" fill="#5ce1e6" />

                {/* Code Syntax Rows */}
                <rect x="30" y="122" width="145" height="10" rx="5" fill="#0e1e2e" />
                <rect x="185" y="122" width="65" height="10" rx="5" fill="#a5f3fc" />

                <rect x="48" y="141" width="105" height="10" rx="5" fill="#a5f3fc" />
                <rect x="162" y="141" width="85" height="10" rx="5" fill="#0e1e2e" />

                <rect x="48" y="160" width="80" height="10" rx="5" fill="#5ce1e6" />
                <rect x="136" y="160" width="65" height="10" rx="5" fill="#a5f3fc" />

                <rect x="30" y="179" width="55" height="10" rx="5" fill="#0e1e2e" />

                {/* Floating Bracket Badge */}
                <g transform="translate(250, 90)">
                  <circle cx="0" cy="0" r="26" fill="#5ce1e6" stroke="#0e1e2e" strokeWidth="3.2" />
                  <text
                    x="0"
                    y="7.5"
                    textAnchor="middle"
                    fill="#0e1e2e"
                    fontSize="18"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {'{ }'}
                  </text>
                </g>
              </svg>
            </div>
          </motion.div>

          {/* ================= CARD 2: Community ================= */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="relative rounded-3xl bg-[#f8fafc] border border-slate-200/90 flex flex-col justify-between overflow-visible shadow-xs min-h-[385px] sm:min-h-[395px] lg:min-h-[405px]"
          >
            {/* Playful Hand-Drawn Doodle resting ON top border */}
            <div className="absolute -top-4 right-6 z-20 pointer-events-none select-none">
              <svg width="68" height="38" viewBox="0 0 68 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Hand-drawn smile arc */}
                <path
                  d="M 5 12 C 17 31, 48 33, 62 14"
                  stroke="#0e1e2e"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                {/* Left eye dot */}
                <ellipse cx="26" cy="7.5" rx="3.5" ry="4" fill="#0e1e2e" />
                {/* Right eye dot */}
                <ellipse cx="49" cy="8.5" rx="3.5" ry="4" fill="#0e1e2e" />
              </svg>
            </div>

            {/* Top Text Content */}
            <div className="p-6 sm:p-7 pb-0 relative z-10">
              <h3 className="font-headline font-bold text-xl text-ink-heading mb-2 tracking-tight">
                {features[1].title}
              </h3>
              <p className="text-sm text-ink-body leading-relaxed">
                {features[1].description}
              </p>
            </div>

            {/* Bottom Graphic: Wireframe Globe (Expansive dome spanning full card width) */}
            <div className="relative w-full h-56 sm:h-60 lg:h-64 mt-auto overflow-hidden rounded-b-3xl flex items-end justify-center pointer-events-none select-none">
              <svg
                viewBox="0 0 320 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto max-h-[220px]"
                preserveAspectRatio="xMidYMax meet"
              >
                {/* Globe Hemisphere arching from bottom edge to edge */}
                <path
                  d="M 0 220 A 160 172 0 0 1 320 220 Z"
                  fill="#cffafe"
                  stroke="#0e1e2e"
                  strokeWidth="3.2"
                />

                {/* Continental Soft Mint Patch */}
                <path
                  d="M 45 220 C 80 150, 120 115, 160 115 C 200 115, 245 155, 275 220 Z"
                  fill="#a5f3fc"
                />

                {/* Wireframe Longitude Lines */}
                <path d="M 160 48 L 160 220" stroke="#0e1e2e" strokeWidth="2.8" />
                <path d="M 160 48 C 105 75, 55 145, 38 220" stroke="#0e1e2e" strokeWidth="2.5" />
                <path d="M 160 48 C 215 75, 265 145, 282 220" stroke="#0e1e2e" strokeWidth="2.5" />

                {/* Latitude Arcs */}
                <path d="M 14 162 C 72 134, 248 134, 306 162" stroke="#0e1e2e" strokeWidth="2.5" />
                <path d="M 52 108 C 96 88, 224 88, 268 108" stroke="#0e1e2e" strokeWidth="2.5" />

                {/* North Pole Node */}
                <circle cx="160" cy="48" r="8" fill="#0e1e2e" />
                <circle cx="160" cy="148" r="7" fill="#0e1e2e" />

                {/* Node Badge 1 (Left - Terminal) */}
                <g transform="translate(68, 102)">
                  <circle cx="0" cy="0" r="17" fill="#0e1e2e" />
                  <circle cx="0" cy="0" r="12" fill="#5ce1e6" />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fill="#0e1e2e"
                    fontSize="10.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    &gt;_
                  </text>
                </g>

                {/* Node Badge 2 (Lower Left) */}
                <g transform="translate(98, 185)">
                  <circle cx="0" cy="0" r="14" fill="#0e1e2e" />
                  <circle cx="0" cy="0" r="9.5" fill="#5ce1e6" />
                </g>

                {/* Node Badge 3 (Right - Code) */}
                <g transform="translate(252, 132)">
                  <circle cx="0" cy="0" r="17" fill="#0e1e2e" />
                  <circle cx="0" cy="0" r="12" fill="#5ce1e6" />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fill="#0e1e2e"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    &lt;/&gt;
                  </text>
                </g>
              </svg>
            </div>
          </motion.div>

          {/* ================= CARD 3: Competitions ================= */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.19 }}
            className="relative rounded-3xl bg-[#f8fafc] border border-slate-200/90 flex flex-col justify-between overflow-hidden shadow-xs min-h-[385px] sm:min-h-[395px] lg:min-h-[405px]"
          >
            {/* Top Text Content */}
            <div className="p-6 sm:p-7 pb-0 relative z-10">
              <h3 className="font-headline font-bold text-xl text-ink-heading mb-2 tracking-tight">
                {features[2].title}
              </h3>
              <p className="text-sm text-ink-body leading-relaxed">
                {features[2].description}
              </p>
            </div>

            {/* Bottom Graphic: Podium & Trophy (Broad stance across card width) */}
            <div className="relative w-full h-56 sm:h-60 lg:h-64 mt-auto overflow-hidden rounded-b-3xl flex items-end justify-center pointer-events-none select-none px-2 sm:px-3">
              <svg
                viewBox="0 0 320 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto max-h-[220px]"
                preserveAspectRatio="xMidYMax meet"
              >
                {/* 2nd Place Step (Left) */}
                <rect x="18" y="122" width="92" height="105" rx="5" fill="#ffffff" stroke="#0e1e2e" strokeWidth="3.2" />
                <text x="64" y="162" textAnchor="middle" fill="#0e1e2e" fontSize="22" fontWeight="bold" fontFamily="monospace">2</text>

                {/* 1st Place Step (Center) */}
                <rect x="110" y="86" width="100" height="140" rx="5" fill="#cffafe" stroke="#0e1e2e" strokeWidth="3.2" />
                <text x="160" y="130" textAnchor="middle" fill="#0e1e2e" fontSize="28" fontWeight="bold" fontFamily="monospace">1</text>

                {/* 3rd Place Step (Right) */}
                <rect x="210" y="110" width="92" height="115" rx="5" fill="#ffffff" stroke="#0e1e2e" strokeWidth="3.2" />
                <text x="256" y="152" textAnchor="middle" fill="#0e1e2e" fontSize="22" fontWeight="bold" fontFamily="monospace">3</text>

                {/* Victory Trophy on Step 1 */}
                <g transform="translate(160, 32)">
                  {/* Left Handle */}
                  <path
                    d="M -30 -14 C -45 -14, -45 14, -26 18"
                    stroke="#0e1e2e"
                    strokeWidth="3.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* Right Handle */}
                  <path
                    d="M 30 -14 C 45 -14, 45 14, 26 18"
                    stroke="#0e1e2e"
                    strokeWidth="3.2"
                    fill="none"
                    strokeLinecap="round"
                  />

                  {/* Trophy Body */}
                  <path
                    d="M -30 -26 H 30 V 5 C 30 26, -30 26, -30 5 Z"
                    fill="#5ce1e6"
                    stroke="#0e1e2e"
                    strokeWidth="3.2"
                  />

                  {/* Stem & Foot */}
                  <path d="M -8 24 V 36 H 8 V 24" fill="#ffffff" stroke="#0e1e2e" strokeWidth="3.2" />
                  <path d="M -20 36 H 20" stroke="#0e1e2e" strokeWidth="3.5" strokeLinecap="round" />

                  {/* Star Badge */}
                  <polygon
                    points="0,-10 3,-1 11,-1 5,3 7,11 0,6 -7,11 -5,3 -11,-1 -3,-1"
                    fill="#ffffff"
                    stroke="#0e1e2e"
                    strokeWidth="1.8"
                  />
                </g>
              </svg>
            </div>
          </motion.div>

          {/* ================= CARD 4: Resources ================= */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.26 }}
            className="relative rounded-3xl bg-[#f8fafc] border border-slate-200/90 flex flex-col justify-between overflow-hidden shadow-xs min-h-[385px] sm:min-h-[395px] lg:min-h-[405px]"
          >
            {/* Top Text Content */}
            <div className="p-6 sm:p-7 pb-0 relative z-10">
              <h3 className="font-headline font-bold text-xl text-ink-heading mb-2 tracking-tight">
                {features[3].title}
              </h3>
              <p className="text-sm text-ink-body leading-relaxed">
                {features[3].description}
              </p>
            </div>

            {/* Bottom Graphic: Study Roadmaps & Guidance Compass (Wide sweeping curves) */}
            <div className="relative w-full h-56 sm:h-60 lg:h-64 mt-auto overflow-hidden rounded-b-3xl flex items-end justify-center pointer-events-none select-none px-2 sm:px-3">
              <svg
                viewBox="0 0 320 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto max-h-[220px]"
                preserveAspectRatio="xMidYMax meet"
              >
                {/* Bottom Book Slab */}
                <g transform="translate(160, 178)">
                  <path
                    d="M -135 0 C -135 -14, -112 -21, 0 -12 C 112 -21, 135 -14, 135 0 V 30 C 135 30, 112 21, 0 28 C -112 21, -135 30, -135 30 Z"
                    fill="#ffffff"
                    stroke="#0e1e2e"
                    strokeWidth="3.2"
                  />
                  <line x1="0" y1="-12" x2="0" y2="28" stroke="#0e1e2e" strokeWidth="2.8" />
                </g>

                {/* Middle Book Slab */}
                <g transform="translate(160, 142)">
                  <path
                    d="M -142 0 C -142 -14, -120 -21, 0 -12 C 120 -21, 142 -14, 142 0 V 30 C 142 30, 120 21, 0 28 C -120 21, -142 30, -142 30 Z"
                    fill="#cffafe"
                    stroke="#0e1e2e"
                    strokeWidth="3.2"
                  />
                  <line x1="0" y1="-12" x2="0" y2="28" stroke="#0e1e2e" strokeWidth="2.8" />
                </g>

                {/* Top Open Guide Slab */}
                <g transform="translate(160, 106)">
                  <path
                    d="M -150 0 C -150 -16, -128 -23, 0 -14 C 128 -23, 150 -16, 150 0 V 32 C 150 32, 128 20, 0 30 C -128 20, -150 32, -150 32 Z"
                    fill="#5ce1e6"
                    stroke="#0e1e2e"
                    strokeWidth="3.2"
                  />
                  <line x1="0" y1="-14" x2="0" y2="30" stroke="#0e1e2e" strokeWidth="2.8" />

                  {/* Bookmark Ribbon */}
                  <path
                    d="M 22 -14 V 32 L 32 23 L 42 32 V -14"
                    fill="#ffffff"
                    stroke="#0e1e2e"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Compass Star Guidance Badge */}
                <g transform="translate(160, 40)">
                  <circle cx="0" cy="0" r="24" fill="#ffffff" stroke="#0e1e2e" strokeWidth="3.2" />
                  {/* Compass 4-Point Star Diamond */}
                  <polygon
                    points="0,-16 5.5,-3 17,0 5.5,3 0,16 -5.5,3 -17,0 -5.5,-3"
                    fill="#5ce1e6"
                    stroke="#0e1e2e"
                    strokeWidth="1.8"
                  />
                  <circle cx="0" cy="0" r="4" fill="#0e1e2e" />
                </g>
              </svg>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
