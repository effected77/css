'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  User,
  GraduationCap,
  EnvelopeSimple,
  Phone,
  PaperPlaneRight,
  CheckCircle,
  WarningCircle,
  ArrowLeft,
  Sparkle,
  Code,
  ShareNetwork,
  InstagramLogo,
  LinkedinLogo,
  Link as LinkIcon,
  Heart,
  Article,
} from '@phosphor-icons/react'
import FacebookIcon from '@/components/icons/FacebookIcon'
import TurnstileWidget from '@/components/TurnstileWidget'
import { useLanguage } from '@/context/LanguageContext'

const TECH_TRACKS = [
  'Web Development (Frontend & Backend)',
  'Artificial Intelligence & Machine Learning',
  'Linux Administration & DevOps',
  'Cyber Security & CTFs',
  'Competitive Programming & Algorithms',
  'UI/UX Design & Branding',
  'Event Logistics & Media Production',
]

export default function JoinPage() {
  const { t } = useLanguage()

  const [loadingStatus, setLoadingStatus] = useState(true)
  const [isOpen, setIsOpen] = useState(true)
  const [captchaEnabled, setCaptchaEnabled] = useState(true)

  const [formData, setFormData] = useState({
    firstName: '',
    secondName: '',
    degree: '',
    email: '',
    phone: '',
    bio: '',
    selectedTracks: [] as string[],
    motivation: '',
    portfolio: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [captchaResetKey, setCaptchaResetKey] = useState(0)

  useEffect(() => {
    fetch('/api/recruitment')
      .then((res) => res.json())
      .then((data) => {
        setIsOpen(Boolean(data.is_open))
        setCaptchaEnabled(data.turnstile_enabled !== false)
      })
      .catch(() => {
        setIsOpen(true)
      })
      .finally(() => {
        setLoadingStatus(false)
      })
  }, [])

  const handleTrackToggle = (track: string) => {
    setFormData((prev) => {
      const exists = prev.selectedTracks.includes(track)
      if (exists) {
        return { ...prev, selectedTracks: prev.selectedTracks.filter((t) => t !== track) }
      } else {
        return { ...prev, selectedTracks: [...prev.selectedTracks, track] }
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    if (captchaEnabled && !captchaToken) {
      setErrorMessage('Complete the security check before submitting your application.')
      return
    }
    setSubmitting(true)

    try {
      const res = await fetch('/api/recruitment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: [formData.firstName.trim(), formData.secondName.trim()].filter(Boolean).join(' '),
          degree: formData.degree,
          email: formData.email,
          phone: formData.phone,
          bio: formData.bio,
          interests: formData.selectedTracks.join(', '),
          motivation: formData.motivation,
          portfolio: formData.portfolio,
          ...(captchaEnabled ? { turnstileToken: captchaToken } : {}),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit application')
      }

      setSubmitted(true)
    } catch (err) {
      setErrorMessage((err as Error).message || 'Something went wrong. Please check your network and try again.')
    } finally {
      setSubmitting(false)
      setCaptchaToken('')
      setCaptchaResetKey((current) => current + 1)
    }
  }

  if (loadingStatus) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-mono text-slate-500">Checking recruitment portal status...</p>
      </div>
    )
  }

  // 1. RECRUITMENT CLOSED SCREEN
  if (!isOpen) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-amber-50 border-2 border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
            <WarningCircle size={44} weight="duotone" />
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 font-bold bg-amber-100/70 px-3 py-1 rounded-full border border-amber-300">
              Registration Closed
            </span>
            <h1 className="font-headline font-black text-2xl sm:text-3xl text-[#0e1e2e]">
              Recruitment is Currently Closed
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              Unfortunately the registration is closed. Follow us on our social media so when the registration opens you'll get notified.
            </p>
          </div>

          {/* Social media links */}
          <div className="pt-6 border-t border-slate-100">
            <span className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider block mb-4 flex items-center justify-center gap-1.5">
              <ShareNetwork size={15} className="text-cyan-600" />
              <span>Follow Our Official Channels</span>
            </span>

            <div className="flex items-center justify-center gap-4">
              <a
                href="https://www.facebook.com/profile.php?id=61567373587804"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-[#1877f2] text-slate-700 hover:text-white border border-slate-200 transition-all flex items-center justify-center shadow-xs group"
                title="Facebook"
              >
                <FacebookIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
              </a>

              <a
                href="https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-[#e4405f] text-slate-700 hover:text-white border border-slate-200 transition-all flex items-center justify-center shadow-xs group"
                title="Instagram"
              >
                <InstagramLogo size={22} className="transition-transform group-hover:scale-110" />
              </a>

              <a
                href="https://www.linkedin.com/in/css-club-saida-a73457335"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-[#0077b5] text-slate-700 hover:text-white border border-slate-200 transition-all flex items-center justify-center shadow-xs group"
                title="LinkedIn"
              >
                <LinkedinLogo size={22} className="transition-transform group-hover:scale-110" />
              </a>
            </div>
          </div>

          <div className="pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase font-bold tracking-wider transition-colors shadow-sm"
            >
              <ArrowLeft size={16} />
              <span>Back to Club Homepage</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 2. SUBMISSION SUCCESS SCREEN
  if (submitted) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-emerald-50 border-2 border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-sm animate-bounce">
            <CheckCircle size={48} weight="fill" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-bold bg-emerald-100/70 px-3 py-1 rounded-full border border-emerald-300">
              Application Received
            </span>
            <h1 className="font-headline font-black text-2xl sm:text-3xl text-[#0e1e2e]">
              Welcome to the Process, {[formData.firstName, formData.secondName].filter(Boolean).join(' ')}!
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              Your registration application has been successfully submitted to the CSSC Board. We will review your profile and contact you via email regarding orientation and team onboarding!
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-500 text-left space-y-1.5">
            <div><strong>Registered Email:</strong> {formData.email}</div>
            <div><strong>Academic Level:</strong> {formData.degree}</div>
            {formData.selectedTracks.length > 0 && (
              <div><strong>Tracks:</strong> {formData.selectedTracks.join(', ')}</div>
            )}
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="w-full py-3.5 px-6 rounded-xl bg-[#0e1e2e] hover:bg-slate-800 text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors shadow-sm inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} />
              <span>Return to Club Website</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 3. FULL REGISTRATION PAGE WITH PERSONAL + "TELL US MORE ABOUT YOURSELF" FIELDS
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Top Header Card */}
      <div className="text-center mb-10 sm:mb-12">
        <Link
          href="/"
          className="flex w-fit items-center gap-1.5 text-xs font-mono text-cyan-700 hover:text-cyan-800 transition-colors mb-4 font-semibold mx-auto"
        >
          <ArrowLeft size={14} />
          <span>Back to Club Website</span>
        </Link>

        <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-700 font-bold block mb-1">
          University of Saida Dr. Moulay Tahar · Faculty of MIT
        </span>
        <h1 className="text-3xl sm:text-4xl font-headline font-black text-[#0e1e2e] tracking-tight">
          Join the CSSC Scientific Club
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-2 leading-relaxed">
          Become an active member of our student engineering community. Fill out this form with your academic details and tell us about your passions and goals!
        </p>
      </div>

      {/* Main Inscription Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
            <WarningCircle size={18} className="shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Section 1: Basic & Academic Information */}
        <div>
          <div className="flex items-center gap-2 pb-3 mb-5 border-b border-slate-100">
            <User size={20} className="text-cyan-700" weight="bold" />
            <h2 className="font-headline font-bold text-base text-[#0e1e2e]">
              1. Personal & University Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* First Name */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                First Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  autoComplete="given-name"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="e.g. Belkbir"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Second Name */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                Second Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  autoComplete="additional-name"
                  value={formData.secondName}
                  onChange={(e) => setFormData({ ...formData, secondName: e.target.value })}
                  placeholder="e.g. Djillali"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                />
              </div>
              <p className="mt-1 text-[10px] font-mono text-slate-500">Accepted members appear as Second Name FIRST NAME, for example: Djillali BELKBIR.</p>
            </div>

            {/* Academic Level / Branch */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                Academic Degree & Specialty *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <GraduationCap size={16} />
                </span>
                <input
                  type="text"
                  required
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  placeholder="e.g. L2 Computer Science, M1 AI, L3 Networks..."
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                E-mail *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <EnvelopeSimple size={16} />
                </span>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="student@univ-saida.dz"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="05 / 06 / 07..."
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Tell Us More About Yourself */}
        <div>
          <div className="flex items-center gap-2 pb-3 mb-5 border-b border-slate-100">
            <Sparkle size={20} className="text-cyan-700" weight="bold" />
            <h2 className="font-headline font-bold text-base text-[#0e1e2e]">
              2. Tell Us More About Yourself
            </h2>
          </div>

          <div className="space-y-5">
            {/* Bio / Background */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                About Yourself & Background
              </label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Share a short introduction about yourself, your hobbies, previous coding projects, or what you enjoy doing in your free time..."
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Tech Tracks of Interest */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-2">
                Which Tracks or Skills are You Most Interested In? (Click to select)
              </label>
              <div className="flex flex-wrap gap-2">
                {TECH_TRACKS.map((track) => {
                  const selected = formData.selectedTracks.includes(track)
                  return (
                    <button
                      key={track}
                      type="button"
                      onClick={() => handleTrackToggle(track)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all border cursor-pointer ${
                        selected
                          ? 'bg-cyan-600 text-white border-cyan-600 font-bold shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {track}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Motivation */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                Why Do You Want to Join CSSC?
              </label>
              <textarea
                rows={3}
                value={formData.motivation}
                onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                placeholder="What motivates you to join our scientific club? What do you hope to learn, share, or build with other students?"
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Portfolio / GitHub / LinkedIn */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-semibold mb-1.5">
                Portfolio, GitHub, or LinkedIn Profile (Optional)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <LinkIcon size={16} />
                </span>
                <input
                  type="url"
                  value={formData.portfolio}
                  onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                  placeholder="https://github.com/your-username or https://linkedin.com/in/..."
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {captchaEnabled && (
          <div className="border-t border-slate-100 pt-5 space-y-2">
            <p className="text-xs text-slate-600 font-mono">Complete the security check to send your application.</p>
            <TurnstileWidget
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''}
              action="join"
              resetKey={captchaResetKey}
              onToken={setCaptchaToken}
            />
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-mono">
            * Required fields. All members receive equal access to club events.
          </p>

          <button
            type="submit"
            disabled={submitting || (captchaEnabled && !captchaToken)}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0e1e2e] hover:bg-cyan-700 text-white font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Submitting Application...</span>
              </>
            ) : (
              <>
                <PaperPlaneRight size={16} weight="bold" />
                <span>Submit Membership Application</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
