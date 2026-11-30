'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  InstagramLogo,
  LinkedinLogo,
  GithubLogo,
  CheckCircle,
  WarningCircle,
} from '@phosphor-icons/react'
import FacebookIcon from '@/components/icons/FacebookIcon'
import { useLanguage } from '@/context/LanguageContext'

// Vector triangle chevrons matching the site's primary keycap buttons
const TriRight = ({ className = '' }: { className?: string }) => (
  <svg
    width="6"
    height="8"
    viewBox="0 0 6 8"
    fill="currentColor"
    className={`inline-block shrink-0 transition-transform duration-200 ease-out ${className}`}
    aria-hidden="true"
  >
    <path d="M0 0.5L6 4L0 7.5Z" />
  </svg>
)

const TriLeft = ({ className = '' }: { className?: string }) => (
  <svg
    width="6"
    height="8"
    viewBox="0 0 6 8"
    fill="currentColor"
    className={`inline-block shrink-0 transition-transform duration-200 ease-out ${className}`}
    aria-hidden="true"
  >
    <path d="M6 0.5L0 4L6 7.5Z" />
  </svg>
)

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    honeypot: '',
  })
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const formStartTime = useRef(Date.now())
  const lastSubmissionTime = useRef(0)
  const [submissionAttempts, setSubmissionAttempts] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const { t } = useLanguage()

  useEffect(() => {
    formStartTime.current = Date.now()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Honeypot check
    if (formData.honeypot) {
      setFormStatus('success')
      setFormData({ name: '', email: '', message: '', honeypot: '' })
      return
    }

    // Time spent check
    const timeSpent = Date.now() - formStartTime.current
    if (timeSpent < 2000) {
      setFormStatus('error')
      setErrorMessage('Please take a moment to complete the form.')
      return
    }

    const now = Date.now()
    if (now - lastSubmissionTime.current < 10000) {
      setSubmissionAttempts((prev) => prev + 1)
      if (submissionAttempts >= 2) {
        setFormStatus('error')
        setErrorMessage('Too many submissions in a row. Please wait a moment and try again.')
        return
      }
    } else {
      setSubmissionAttempts(0)
    }

    lastSubmissionTime.current = now
    setFormStatus('submitting')

    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      setFormStatus('success')
      setFormData({ name: '', email: '', message: '', honeypot: '' })
      formStartTime.current = Date.now()

      setTimeout(() => setFormStatus('idle'), 6000)
    } catch (err) {
      setFormStatus('error')
      setErrorMessage((err as Error).message || 'Something went wrong. Please try again or email us directly.')
      setTimeout(() => setFormStatus('idle'), 6000)
    }
  }

  return (
    <section
      id="contact"
      className="py-20 md:py-28 bg-white relative border-t border-divider overflow-hidden overflow-x-clip scroll-mt-20 md:scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column: Heading & Accessible Form */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              {/* Heading with Organic Hand-Drawn Brush Curve Underline */}
              <motion.h2
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-3"
              >
                {t('contact.title_part1', 'Get in')}{' '}
                <span className="relative inline-block text-ink-heading">
                  <span>{t('contact.title_part2', 'touch')}</span>
                  {/* Organic brush curve in site blue */}
                  <svg
                    className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-3 sm:h-3.5 text-accent-dark overflow-visible"
                    viewBox="0 0 120 14"
                    fill="none"
                    preserveAspectRatio="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3 9.5C30 4 70 3.5 117 8.5"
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
                transition={{ duration: 0.4, delay: 0.05 }}
                className="text-base sm:text-lg text-ink-body leading-relaxed mb-8 sm:mb-10"
              >
                {t('contact.subtitle', "Have a question or need help? We're here for you.")}
              </motion.p>

              {/* Form matching reference layout */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 2-Column Name & Email Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  {/* Your Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold text-ink-heading mb-2"
                    >
                      {t('contact.your_name', 'Your Name')} <span className="text-accent-dark font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder={t('contact.name_placeholder', 'Your Full Name')}
                      disabled={formStatus === 'submitting'}
                      className="w-full px-4 py-3 rounded-xl sm:rounded-2xl bg-white border border-slate-200 text-ink-heading placeholder:text-slate-400 focus:border-accent-dark focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm shadow-xs"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-ink-heading mb-2"
                    >
                      {t('contact.email', 'Email')} <span className="text-accent-dark font-bold">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder={t('contact.email_placeholder', 'Your Academic or Personal Email')}
                      disabled={formStatus === 'submitting'}
                      className="w-full px-4 py-3 rounded-xl sm:rounded-2xl bg-white border border-slate-200 text-ink-heading placeholder:text-slate-400 focus:border-accent-dark focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm shadow-xs"
                    />
                  </div>
                </div>

                {/* Your Message */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-semibold text-ink-heading mb-2"
                  >
                    {t('contact.message', 'Your Message')} <span className="text-accent-dark font-bold">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder={t('contact.message_placeholder', 'Write your message here...')}
                    disabled={formStatus === 'submitting'}
                    className="w-full px-4 py-3.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 text-ink-heading placeholder:text-slate-400 focus:border-accent-dark focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm shadow-xs resize-none"
                  />
                </div>

                {/* Bot Honeypot */}
                <div className="sr-only">
                  <input
                    type="text"
                    id="honeypot"
                    name="honeypot"
                    value={formData.honeypot}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* Status Feedback Messages */}
                <AnimatePresence>
                  {formStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm flex items-center gap-2.5 shadow-xs"
                    >
                      <CheckCircle size={20} weight="fill" className="text-emerald-600 shrink-0" />
                      <span>{t('contact.success', 'Your message has been sent. We\'ll get back to you shortly.')}</span>
                    </motion.div>
                  )}

                  {formStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="p-4 rounded-xl bg-red-50 border border-red-300 text-red-800 text-sm flex items-center gap-2.5 shadow-xs"
                    >
                      <WarningCircle size={20} weight="fill" className="text-red-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button (Site's Primary Keycap Button matching Hero) */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    className="group inline-flex items-center justify-center gap-2 bg-[#1c1c1e] text-[#f4f4f5] hover:text-[#5ce1e6] font-mono text-xs sm:text-sm font-bold tracking-wider uppercase px-6 sm:px-7 py-3 rounded-lg border-t border-white/20 border-x border-white/10 shadow-[0_3px_0_0_#000000] active:translate-y-[2px] active:shadow-[0_1px_0_0_#000000] transition-all focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {formStatus === 'submitting' ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#5ce1e6] border-t-transparent rounded-full animate-spin" />
                        <span>{t('contact.sending', 'DELIVERING MESSAGE...')}</span>
                      </>
                    ) : (
                      <>
                        <TriRight className="group-hover:translate-x-1.5 text-current" />
                        <span>{t('contact.send_message')}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Dark Info Card (Address & Follow) */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[2rem] sm:rounded-[2.5rem] bg-[#0e1e2e] text-white p-8 sm:p-10 lg:p-12 border border-slate-800 shadow-xl relative overflow-hidden min-h-[360px]">
            {/* Ambient Accent Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-dark/10 rounded-full blur-3xl pointer-events-none" />

            {/* Section 1: Address */}
            <div className="relative z-10">
              <h3 className="text-xl sm:text-2xl font-bold font-headline text-white tracking-tight mb-2.5">
                Address
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-4">
                Faculty of MIT, University of Saida Dr. Moulay Tahar
                <br />
                Saïda, Algeria
              </p>

              {/* University & Faculty (MIT) Official Logos */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="https://www.univ-saida.dz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/95 hover:bg-white p-2 rounded-xl border border-slate-700/60 transition-all duration-200 hover:scale-105 shadow-sm inline-flex items-center"
                  title="University of Saïda Dr. Moulay Tahar"
                >
                  <img
                    src="/images/univ-saida-logo.png"
                    alt="University of Saïda Dr. Moulay Tahar Logo"
                    className="h-10 sm:h-12 w-auto object-contain"
                  />
                </a>
                <div
                  className="bg-white/95 hover:bg-white p-2 rounded-xl border border-slate-700/60 transition-all duration-200 hover:scale-105 shadow-sm inline-flex items-center"
                  title="Faculty of Mathematics, Computer Science & Telecommunications (MIT)"
                >
                  <img
                    src="/images/mit-saida-logo.jpg"
                    alt="Faculty of MIT Saida Logo"
                    className="h-10 sm:h-12 w-auto object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Follow */}
            <div className="relative z-10 pt-8 sm:pt-10">
              <h3 className="text-xl sm:text-2xl font-bold font-headline text-white tracking-tight mb-4">
                Follow
              </h3>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.facebook.com/profile.php?id=61567373587804"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC on Facebook"
                  className="w-10 h-10 rounded-full bg-white text-[#0e1e2e] flex items-center justify-center transition-all duration-200 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 shadow-sm"
                >
                  <FacebookIcon size={18} />
                </a>
                <a
                  href="https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC on Instagram"
                  className="w-10 h-10 rounded-full bg-white text-[#0e1e2e] flex items-center justify-center transition-all duration-200 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 shadow-sm"
                >
                  <InstagramLogo size={20} weight="bold" />
                </a>
                <a
                  href="https://www.linkedin.com/in/css-club-saida-a73457335"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC on LinkedIn"
                  className="w-10 h-10 rounded-full bg-white text-[#0e1e2e] flex items-center justify-center transition-all duration-200 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 shadow-sm"
                >
                  <LinkedinLogo size={20} weight="bold" />
                </a>
                <a
                  href="https://github.com/css-club"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC on GitHub"
                  className="w-10 h-10 rounded-full bg-white text-[#0e1e2e] flex items-center justify-center transition-all duration-200 hover:bg-[#5ce1e6] hover:scale-105 active:scale-95 shadow-sm"
                >
                  <GithubLogo size={20} weight="bold" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
