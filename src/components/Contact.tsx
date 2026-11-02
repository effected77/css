'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  EnvelopeSimple,
  InstagramLogo,
  LinkedinLogo,
  GithubLogo,
  PaperPlaneRight,
  CheckCircle,
  WarningCircle,
} from '@phosphor-icons/react'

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
    if (timeSpent < 2500) {
      setFormStatus('error')
      setErrorMessage('Please take a moment to complete the form thoroughly.')
      return
    }

    const now = Date.now()
    if (now - lastSubmissionTime.current < 10000) {
      setSubmissionAttempts((prev) => prev + 1)
      if (submissionAttempts >= 2) {
        setFormStatus('error')
        setErrorMessage('Too many rapid submissions. Please wait a minute.')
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
      setErrorMessage((err as Error).message || 'Something went wrong. Please try again.')
      setTimeout(() => setFormStatus('idle'), 6000)
    }
  }

  return (
    <section id="contact" className="py-20 md:py-28 bg-white relative border-t border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact Information */}
          <div className="lg:col-span-5">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline text-ink-heading tracking-tight mb-4">
              Get In{' '}
              <span className="relative inline-block text-ink-heading">
                <span className="relative z-10">Touch</span>
                <span className="absolute bottom-1 left-0 w-full h-3 bg-accent/40 -z-0 rounded-xs" />
              </span>
            </h2>
            <p className="text-base sm:text-lg text-ink-body leading-relaxed mb-8">
              Have questions about upcoming workshops, want to collaborate with our club, or looking to sponsor our student hackathons? Reach out anytime.
            </p>

            {/* Direct Email Card */}
            <div className="rounded-xl bg-base border border-divider p-5 mb-6 shadow-xs">
              <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold mb-1 block">
                Official Club Email
              </span>
              <a
                href="mailto:computersciencesc16@gmail.com"
                className="text-base font-semibold text-ink-heading hover:text-accent-dark flex items-center gap-2 transition-colors"
              >
                <EnvelopeSimple size={18} weight="bold" className="text-accent-dark" />
                <span>computersciencesc16@gmail.com</span>
              </a>
            </div>

            {/* Social Channels */}
            <div>
              <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold mb-3 block">
                Follow Club Updates
              </span>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC Instagram"
                  className="w-10 h-10 rounded-xl bg-base border border-divider text-ink-heading hover:bg-white hover:border-slate-400 flex items-center justify-center transition-all shadow-xs"
                >
                  <InstagramLogo size={20} weight="bold" />
                </a>
                <a
                  href="https://www.linkedin.com/in/css-club-saida-a73457335"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC LinkedIn"
                  className="w-10 h-10 rounded-xl bg-base border border-divider text-ink-heading hover:bg-white hover:border-slate-400 flex items-center justify-center transition-all shadow-xs"
                >
                  <LinkedinLogo size={20} weight="bold" />
                </a>
                <a
                  href="https://github.com/css-club"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CSSC GitHub"
                  className="w-10 h-10 rounded-xl bg-base border border-divider text-ink-heading hover:bg-white hover:border-slate-400 flex items-center justify-center transition-all shadow-xs"
                >
                  <GithubLogo size={20} weight="bold" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Accessible Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-base border border-divider p-6 sm:p-8 lg:p-10 shadow-sm">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Status Messages */}
                <AnimatePresence>
                  {formStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm flex items-center gap-2.5"
                    >
                      <CheckCircle size={18} weight="fill" className="text-emerald-600" />
                      <span>Your message has been sent successfully. We will reply shortly!</span>
                    </motion.div>
                  )}

                  {formStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-4 rounded-xl bg-red-50 border border-red-300 text-red-800 text-sm flex items-center gap-2.5"
                    >
                      <WarningCircle size={18} weight="fill" className="text-red-600" />
                      <span>{errorMessage}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Name Input */}
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-ink-heading mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Amina Benali"
                    disabled={formStatus === 'submitting'}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-divider text-ink-heading placeholder:text-slate-400 focus:border-accent-dark focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm shadow-xs"
                  />
                </div>

                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-ink-heading mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="e.g. student@univ-saida.dz"
                    disabled={formStatus === 'submitting'}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-divider text-ink-heading placeholder:text-slate-400 focus:border-accent-dark focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm shadow-xs"
                  />
                </div>

                {/* Message Input */}
                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-ink-heading mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder="Tell us what workshop or collaboration you would like to discuss..."
                    disabled={formStatus === 'submitting'}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-divider text-ink-heading placeholder:text-slate-400 focus:border-accent-dark focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm shadow-xs"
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

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={formStatus === 'submitting'}
                  className="w-full btn-primary-action py-3 font-bold text-sm tracking-wide flex items-center justify-center gap-2"
                >
                  {formStatus === 'submitting' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                      <span>Delivering Message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <PaperPlaneRight size={16} weight="bold" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
