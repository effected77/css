'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  CheckCircle,
  WarningCircle,
  User,
  GraduationCap,
  EnvelopeSimple,
  Phone,
  PaperPlaneRight,
  InstagramLogo,
  LinkedinLogo,
  ShareNetwork,
} from '@phosphor-icons/react'
import FacebookIcon from '@/components/icons/FacebookIcon'
import { useLanguage } from '@/context/LanguageContext'

interface JoinTeamModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function JoinTeamModal({ isOpen, onClose }: JoinTeamModalProps) {
  const { t } = useLanguage()

  const [loadingStatus, setLoadingStatus] = useState(true)
  const [isRecruitmentOpen, setIsRecruitmentOpen] = useState(true)

  const [formData, setFormData] = useState({
    fullName: '',
    degree: '',
    email: '',
    phone: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Check recruitment status when modal opens
  useEffect(() => {
    if (isOpen) {
      setLoadingStatus(true)
      setSubmitSuccess(false)
      setErrorMessage('')
      fetch('/api/recruitment')
        .then((res) => res.json())
        .then((data) => {
          setIsRecruitmentOpen(Boolean(data.is_open))
        })
        .catch(() => {
          setIsRecruitmentOpen(true)
        })
        .finally(() => {
          setLoadingStatus(false)
        })
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/recruitment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.fullName,
          degree: formData.degree,
          email: formData.email,
          phone: formData.phone,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit application')
      }

      setSubmitSuccess(true)
      setFormData({ fullName: '', degree: '', email: '', phone: '' })
    } catch (err) {
      setErrorMessage((err as Error).message || 'An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#08121d]/70 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 my-8"
        >
          {/* Header */}
          <div className="bg-[#0e1e2e] text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold block mb-0.5">
                CSSC Membership
              </span>
              <h3 className="font-headline font-bold text-lg text-white">
                {t('recruitment.title')}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 sm:p-7">
            {loadingStatus ? (
              <div className="py-16 text-center">
                <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-xs font-mono text-slate-500">Loading recruitment status...</p>
              </div>
            ) : !isRecruitmentOpen ? (
              /* RECRUITMENT CLOSED SCREEN */
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600 shadow-sm">
                  <WarningCircle size={36} weight="duotone" />
                </div>

                <div className="space-y-2">
                  <h4 className="font-headline font-bold text-xl text-[#0e1e2e]">
                    {t('recruitment.closed_title')}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                    {t('recruitment.closed_msg')}
                  </p>
                </div>

                {/* Social media links */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider mb-3 flex items-center justify-center gap-1.5">
                    <ShareNetwork size={14} className="text-cyan-600" />
                    <span>{t('recruitment.follow_us')}</span>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <a
                      href="https://www.facebook.com/profile.php?id=61567373587804"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-[#1877f2] text-slate-700 hover:text-white border border-slate-200 transition-all flex items-center justify-center shadow-xs group"
                      title="Facebook"
                    >
                      <FacebookIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
                    </a>

                    <a
                      href="https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-[#e4405f] text-slate-700 hover:text-white border border-slate-200 transition-all flex items-center justify-center shadow-xs group"
                      title="Instagram"
                    >
                      <InstagramLogo size={20} className="transition-transform group-hover:scale-110" />
                    </a>

                    <a
                      href="https://www.linkedin.com/in/css-club-saida-a73457335"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-[#0077b5] text-slate-700 hover:text-white border border-slate-200 transition-all flex items-center justify-center shadow-xs group"
                      title="LinkedIn"
                    >
                      <LinkedinLogo size={20} className="transition-transform group-hover:scale-110" />
                    </a>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={onClose}
                    className="w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-xs font-bold uppercase transition-colors"
                  >
                    {t('recruitment.close_btn')}
                  </button>
                </div>
              </div>
            ) : submitSuccess ? (
              /* SUBMIT SUCCESS SCREEN */
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600 shadow-sm animate-bounce">
                  <CheckCircle size={36} weight="fill" />
                </div>

                <div className="space-y-2">
                  <h4 className="font-headline font-bold text-xl text-[#0e1e2e]">
                    {t('recruitment.success_title')}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                    {t('recruitment.success_msg')}
                  </p>
                </div>

                <div className="pt-4">
                  <button
                    onClick={onClose}
                    className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
                  >
                    {t('recruitment.close_btn')}
                  </button>
                </div>
              </div>
            ) : (
              /* INSCRIPTION FORM SCREEN */
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-xs text-slate-500 font-normal leading-relaxed mb-4">
                  {t('recruitment.subtitle')}
                </p>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <WarningCircle size={16} className="shrink-0 text-rose-500" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    {t('recruitment.full_name')}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Yassine KADRI"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {/* Degree / Level */}
                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    {t('recruitment.degree')}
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
                      placeholder={t('recruitment.degree_placeholder')}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    {t('recruitment.email')}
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

                {/* Phone (Optional) */}
                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    {t('recruitment.phone')}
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

                {/* Submit button */}
                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl bg-[#0e1e2e] hover:bg-cyan-700 text-white font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{t('recruitment.submitting')}</span>
                      </>
                    ) : (
                      <>
                        <PaperPlaneRight size={16} weight="bold" />
                        <span>{t('recruitment.submit')}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
