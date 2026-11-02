'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Terminal, UsersThree, Trophy, BookOpen, CheckCircle, Code } from '@phosphor-icons/react'

export default function About() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section id="about" className="py-20 md:py-28 bg-white relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Focused vertical stack, NO generic eyebrow */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
            Why Join{' '}
            <span className="relative inline-block text-ink-heading">
              <span className="relative z-10">CSSC</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
            </span>
          </h2>
          <p className="text-base sm:text-lg text-ink-body leading-relaxed">
            More than a club - a student-run engineering collective where you learn by doing, not just listening.
          </p>
        </div>

        {/* Bento Grid: 4 Diverse Asymmetric Cells */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cell 1 (Col Span 2): Practical Labs & Coding Workbenches */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-2 rounded-2xl bg-base border border-divider p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group shadow-sm"
          >
            {/* Background highlight tint */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              <div className="w-12 h-12 rounded-xl bg-white border border-divider flex items-center justify-center text-accent-dark mb-6 shadow-xs">
                <Terminal size={26} weight="duotone" />
              </div>
              <h3 className="font-headline font-bold text-xl sm:text-2xl text-ink-heading mb-3">
                Hands-on Labs, Not Pure Theory
              </h3>
              <p className="text-sm sm:text-base text-ink-body max-w-xl leading-relaxed mb-6">
                From low-level C memory allocation to modern Next.js client-server architectures - our sessions put your hands directly on the keyboard. You write code, break things, debug, and ship. Every session ends with something that compiles and runs.
              </p>
            </div>

            {/* Embedded Developer Terminal Block */}
            <div className="mt-2 rounded-xl bg-[#0e1e2e] text-[#f4f8fb] border border-[#24394d] p-4 font-mono text-xs shadow-md">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#24394d] text-ink-muted text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-[#8196aa]">cssc_lab_environment.sh</span>
                </div>
                <span className="text-accent font-semibold">active</span>
              </div>
              <p className="text-[#c9d6e2]">
                <span className="text-accent font-bold">$</span> gcc -Wall lab_session.c -o solution
              </p>
              <p className="text-[#c9d6e2]">
                <span className="text-accent font-bold">$</span> ./solution --run-tests
              </p>
              <p className="text-green-400 mt-1 flex items-center gap-2">
                <CheckCircle size={14} weight="fill" /> All 8 test cases passed. Zero memory leaks.
              </p>
            </div>
          </motion.div>

          {/* Cell 2 (Col Span 1): Campus Community & Networking */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl bg-base border border-divider p-6 sm:p-8 flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-white border border-divider flex items-center justify-center text-accent-dark mb-6 shadow-xs">
                <UsersThree size={26} weight="duotone" />
              </div>
              <h3 className="font-headline font-bold text-xl text-ink-heading mb-3">
                Peer Community
              </h3>
              <p className="text-sm text-ink-body leading-relaxed mb-6">
                Connect with peers across every academic year. Collaborate on side projects, share resources, and build friendships that outlast university.
              </p>
            </div>

            <div className="pt-4 border-t border-divider">
              <div className="text-xs text-ink-muted uppercase tracking-wider mb-2.5 font-semibold">Community Stack</div>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-md bg-white text-ink-heading text-xs font-semibold border border-divider shadow-xs">Study Rooms</span>
                <span className="px-2.5 py-1 rounded-md bg-white text-ink-heading text-xs font-semibold border border-divider shadow-xs">Discord Lab</span>
                <span className="px-2.5 py-1 rounded-md bg-white text-ink-heading text-xs font-semibold border border-divider shadow-xs">Code Sprints</span>
              </div>
            </div>
          </motion.div>

          {/* Cell 3 (Col Span 1): Hackathons & Competitive Coding */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl bg-base border border-divider p-6 sm:p-8 flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-white border border-divider flex items-center justify-center text-accent-dark mb-6 shadow-xs">
                <Trophy size={26} weight="duotone" />
              </div>
              <h3 className="font-headline font-bold text-xl text-ink-heading mb-3">
                Hackathons & Sprints
              </h3>
              <p className="text-sm text-ink-body leading-relaxed mb-6">
                Put your algorithmic thinking and rapid prototyping skills to the test in campus hackathons and collegiate coding contests.
              </p>
            </div>

            <div className="pt-4 border-t border-divider flex items-center justify-between text-xs text-ink-muted">
              <span className="font-medium">Next sprint series</span>
              <span className="text-ink-heading font-bold bg-white px-2 py-0.5 rounded border border-divider">Semester 2</span>
            </div>
          </motion.div>

          {/* Cell 4 (Col Span 2): Mentorship & Curated Resources */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="md:col-span-2 rounded-2xl bg-base border border-divider p-6 sm:p-8 flex flex-col justify-between shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white border border-divider flex items-center justify-center text-accent-dark mb-6 shadow-xs">
                  <BookOpen size={26} weight="duotone" />
                </div>
                <h3 className="font-headline font-bold text-xl sm:text-2xl text-ink-heading mb-3">
                  Curated Roadmaps & Senior Mentorship
                </h3>
                <p className="text-sm sm:text-base text-ink-body max-w-xl leading-relaxed">
                  Skip the guesswork. Senior members share verified study paths, review your resume, and guide you through open-source contribution - step by step.
                </p>
              </div>

              <div className="flex sm:flex-col gap-2 shrink-0">
                <div className="px-3 py-1.5 rounded-lg bg-white border border-divider text-xs font-semibold text-ink-heading flex items-center gap-2 shadow-xs">
                  <Code size={14} className="text-accent-dark" />
                  <span>Linux & Shell</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white border border-divider text-xs font-semibold text-ink-heading flex items-center gap-2 shadow-xs">
                  <Code size={14} className="text-accent-dark" />
                  <span>Web Architectures</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white border border-divider text-xs font-semibold text-ink-heading flex items-center gap-2 shadow-xs">
                  <Code size={14} className="text-accent-dark" />
                  <span>Backend & APIs</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-divider text-xs text-ink-muted">
              Structured learning tracks reviewed and maintained each semester by master-level students.
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
