'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import {
  CalendarBlank,
  MapPin,
  Clock,
  CheckCircle,
  WarningCircle,
  ArrowLeft,
  GraduationCap,
  User,
  EnvelopeSimple,
  ShieldCheck,
} from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'
import LinkifiedText from '@/components/LinkifiedText'
import { useParams } from 'next/navigation'
import { RegistrationField, DEFAULT_REGISTRATION_FIELDS, isEmailLabel, isEmailRegistrationField } from '@/utils/registrationForm'
import { QrCodeWithLogo, QrCodeModal } from '@/components/QrCodeWithLogo'
import TurnstileWidget from '@/components/TurnstileWidget'

interface EventDetail {
  id: string
  title: string
  date: string
  start_time?: string
  duration_days: number
  location: string
  description: string
  status?: 'upcoming' | 'started' | 'completed'
  registration_enabled: boolean
  max_seats?: number
  registered_count?: number
  is_full?: boolean
  registration_fields?: RegistrationField[]
  anti_spam_mode?: 'cookie_ip' | 'university_email_otp' | 'none'
  otp_domains?: string[]
  turnstile_enabled?: boolean
  existing_registration?: any
}

export default function EventRegisterPage() {
  const params = useParams<{ id: string }>()
  const { t } = useLanguage()
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [captchaToken, setCaptchaToken] = useState('')
  const [captchaResetKey, setCaptchaResetKey] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [registeredData, setRegisteredData] = useState<any | null>(null)
  const [registrationAlreadyExists, setRegistrationAlreadyExists] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState('')
  const [verifiedEmail, setVerifiedEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpSentFor, setOtpSentFor] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)
  const [resendAvailableAt, setResendAvailableAt] = useState(0)
  const [resendCountdown, setResendCountdown] = useState(0)

  useEffect(() => {
    if (!resendAvailableAt) {
      setResendCountdown(0)
      return
    }
    let timeout: number | undefined
    const updateCountdown = () => {
      const seconds = Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000))
      setResendCountdown(seconds)
      if (seconds > 0) timeout = window.setTimeout(updateCountdown, Math.min(1000, seconds * 1000))
    }
    updateCountdown()
    return () => {
      if (timeout !== undefined) window.clearTimeout(timeout)
    }
  }, [resendAvailableAt])

  useEffect(() => {
    async function loadEvent() {
      try {
        const res = await fetch(`/api/events/${params.id}/register`)
        if (res.ok) {
          const data: EventDetail = await res.json()
          setEvent(data)
          const fields =
            data.registration_fields && data.registration_fields.length > 0
              ? data.registration_fields
              : DEFAULT_REGISTRATION_FIELDS
          const initial: Record<string, string> = {}
          fields.forEach((f) => {
            initial[f.id] = ''
          })
          setFormValues(initial)
          if (data.existing_registration) {
            setRegisteredData({ ...data.existing_registration, already_registered: true })
          }
        } else {
          setNotFound(true)
        }
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    loadEvent()
  }, [params.id])

  const fields =
    event?.registration_fields && event.registration_fields.length > 0
      ? event.registration_fields
      : DEFAULT_REGISTRATION_FIELDS

  const getFieldTitleKind = (label: string): 'fullname' | 'degree' | 'email' | 'custom' => {
    const normalized = label.trim().toLowerCase()
    if (normalized === 'full name') return 'fullname'
    if (normalized === 'academic degree / field' || normalized === 'academic degree') return 'degree'
    if (isEmailLabel(label)) return 'email'
    return 'custom'
  }

  const resolveFieldLabel = (field: RegistrationField) => {
    const kind = getFieldTitleKind(field.label)
    if (kind === 'fullname') return t('register.fullname')
    if (kind === 'degree') return t('register.degree')
    if (kind === 'email') return t('register.email')
    return field.label
  }

  const emailField = fields.find(isEmailRegistrationField)
  const firstEmailFieldId = emailField?.id
  const otpEmail = verificationEmail.trim().toLowerCase()
  const emailOtpEnabled = event?.anti_spam_mode === 'university_email_otp'
  const turnstileEnabled = event?.turnstile_enabled !== false
  const codeSentForCurrentEmail = Boolean(otpEmail && otpSentFor === otpEmail)
  const otpDomains = event?.otp_domains?.length ? event.otp_domains : ['@stu.univ-saida.dz', '@gmail.com']
  const allowedEmailServices = otpDomains.join(', ')
  const isAllowedOtpEmail = (email: string) => otpDomains.some((domain) => email.endsWith(domain.toLowerCase()))
  const otpSessionEmailKey = `cssc-event-registration-verified-email:${params.id}`

  useEffect(() => {
    if (!emailOtpEnabled) return
    const savedEmail = window.sessionStorage.getItem(otpSessionEmailKey)
    if (savedEmail) setVerificationEmail(savedEmail)
  }, [emailOtpEnabled, otpSessionEmailKey])

  useEffect(() => {
    if (!emailOtpEnabled || !otpEmail || !isAllowedOtpEmail(otpEmail)) return

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/events/${params.id}/register/otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: otpEmail, action: 'cooldown_status' }),
          signal: controller.signal,
        })
        const data = await res.json()
        if (!controller.signal.aborted && res.ok && data.success) {
          const retryAfter = Math.max(0, Math.ceil(Number(data.retry_after_seconds) || 0))
          if (data.code_sent) setOtpSentFor(otpEmail)
          if (data.verified) {
            setVerifiedEmail(otpEmail)
            window.sessionStorage.setItem(otpSessionEmailKey, otpEmail)
            if (emailField) setFormValues((prev) => ({ ...prev, [emailField.id]: otpEmail }))
          } else {
            window.sessionStorage.removeItem(otpSessionEmailKey)
          }
          setResendAvailableAt(retryAfter > 0 ? Date.now() + retryAfter * 1000 : 0)
        }
      } catch {
        // Sending a new code remains server-checked if this status lookup is unavailable.
      }
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [emailField?.id, emailOtpEnabled, event?.otp_domains, otpEmail, otpSessionEmailKey, params.id])

  const handleSendOtp = async () => {
    setErrorMsg('')
    const captchaNeededForThisRequest = turnstileEnabled && !codeSentForCurrentEmail
    if (captchaNeededForThisRequest && !captchaToken) {
      setErrorMsg(t('event_otp.captcha_required'))
      return
    }
    if (!otpEmail || !isAllowedOtpEmail(otpEmail)) {
      setErrorMsg(t('event_otp.allowed_email_error').replace('{services}', allowedEmailServices))
      return
    }

    setSendingOtp(true)
    try {
      const res = await fetch(`/api/events/${params.id}/register/otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: otpEmail,
          ...(captchaNeededForThisRequest ? { turnstileToken: captchaToken } : {}),
        }),
      })
      const data = await res.json()
      if (data.code === 'OTP_RESEND_COOLDOWN' && Number(data.retry_after_seconds) > 0) {
        const retryAfter = Math.max(1, Math.ceil(Number(data.retry_after_seconds)))
        setOtpSentFor(otpEmail)
        setResendAvailableAt(Date.now() + retryAfter * 1000)
        setErrorMsg('')
        return
      }
      if (!res.ok || !data.success) {
        setErrorMsg(data.code === 'INVALID_ALLOWED_EMAIL'
          ? t('event_otp.allowed_email_error').replace('{services}', allowedEmailServices)
          : data.error || t('event_otp.send_error'))
        return
      }
      setOtpSentFor(otpEmail)
      setOtpCode('')
      setResendAvailableAt(Date.now() + Math.max(1, Number(data.resend_after_seconds) || 30) * 1000)
      setErrorMsg('')
    } catch {
      setErrorMsg(t('event_otp.service_error'))
    } finally {
      setSendingOtp(false)
      setCaptchaToken('')
      setCaptchaResetKey((current) => current + 1)
    }
  }

  const handleVerifyOtp = async () => {
    setErrorMsg('')
    if (!otpEmail || !isAllowedOtpEmail(otpEmail)) {
      setErrorMsg(t('event_otp.allowed_email_error').replace('{services}', allowedEmailServices))
      return
    }
    if (otpSentFor !== otpEmail || !/^\d{6}$/.test(otpCode)) {
      setErrorMsg(t('event_otp.code_required'))
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`/api/events/${params.id}/register/otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail, action: 'verify', code: otpCode }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setErrorMsg(data.code === 'INVALID_ALLOWED_EMAIL'
          ? t('event_otp.allowed_email_error').replace('{services}', allowedEmailServices)
          : data.error || t('event_otp.verify_error'))
        return
      }
      if (data.participant) {
        window.sessionStorage.removeItem(otpSessionEmailKey)
        setRegisteredData({ ...data.participant, already_registered: true })
        setRegistrationAlreadyExists(false)
        return
      }

      setVerifiedEmail(otpEmail)
      window.sessionStorage.setItem(otpSessionEmailKey, otpEmail)
      if (emailField) setFormValues((prev) => ({ ...prev, [emailField.id]: otpEmail }))
      setOtpCode('')
      setErrorMsg('')
    } catch {
      setErrorMsg(t('event_otp.network_error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (emailOtpEnabled && (!verifiedEmail || verifiedEmail !== otpEmail)) {
      setErrorMsg(t('event_otp.verify_before_continue'))
      return
    }
    if (turnstileEnabled && !emailOtpEnabled && !captchaToken) {
      setErrorMsg(t('event_otp.captcha_submit'))
      return
    }
    setSubmitting(true)

    try {
      const res = await fetch(`/api/events/${params.id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          values: formValues,
          ...(emailOtpEnabled ? { verified_email: verifiedEmail } : {}),
          ...(turnstileEnabled ? { turnstileToken: captchaToken } : {}),
        }),
      })
      const data = await res.json()

      if (res.ok && data.success && data.participant) {
        if (emailOtpEnabled) window.sessionStorage.removeItem(otpSessionEmailKey)
        setRegistrationAlreadyExists(false)
        setRegisteredData({ ...data.participant, already_registered: Boolean(data.already_registered) })
      } else if (res.ok && data.already_registered) {
        if (emailOtpEnabled) window.sessionStorage.removeItem(otpSessionEmailKey)
        setRegistrationAlreadyExists(true)
      } else {
        if (data.code === 'PLACES_FULL') {
          setEvent((prev) => (prev ? { ...prev, is_full: true } : prev))
          setErrorMsg(t('register.places_full_desc', 'All available seats for this event have been filled.'))
        } else if (data.code === 'IP_LIMIT' || data.code === 'GLOBAL_IP_LIMIT') {
          setErrorMsg(t('register.ip_limit_error', data.error))
        } else if (data.code === 'OTP_REQUIRED') {
          setVerifiedEmail('')
          window.sessionStorage.removeItem(otpSessionEmailKey)
          setErrorMsg(t('event_otp.verify_before_continue'))
        } else {
          setErrorMsg(data.error || 'Failed to submit registration. Please check your information.')
        }
      }
    } catch {
      setErrorMsg(t('event_otp.network_error'))
    } finally {
      setSubmitting(false)
      setCaptchaToken('')
      setCaptchaResetKey((current) => current + 1)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-cyan-600 border-t-transparent rounded-full animate-spin" />
          <p className="font-mono text-xs text-slate-500">{t('register.loading')}</p>
        </div>
      </div>
    )
  }

  if (notFound || !event) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-lg">
          <WarningCircle size={44} className="text-amber-500 mx-auto mb-3" />
          <h1 className="text-xl font-headline font-bold text-slate-900 mb-2">{t('register.not_found_title')}</h1>
          <p className="text-xs text-slate-500 font-mono mb-6">
            {t('register.not_found_desc')}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-mono text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{t('register.return_home')}</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8 selection:bg-cyan-500 selection:text-white">
      <div className="max-w-2xl mx-auto">
        {/* Top Institutional Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8 pb-4 border-b border-slate-200/80">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-600 hover:text-cyan-700 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{t('register.back_link')}</span>
          </Link>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <div className="hidden sm:block w-9 h-9 relative rounded-xl overflow-hidden">
              <Image src={logo} alt="CSSC Logo" width={36} height={36} className="object-contain rounded-xl" />
            </div>
            <span className="font-headline font-black text-slate-900 tracking-tight text-lg">
              CSSC SAIDA
            </span>
          </div>
        </div>

        {/* Success Confirmation Card */}
        {registrationAlreadyExists ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-xl text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-4 border-2 border-emerald-400">
              <CheckCircle size={36} weight="fill" />
            </div>
            <h1 className="text-2xl font-headline font-bold text-slate-900 mb-2">{t('register.already_registered_title', 'You are already registered')}</h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {t('register.duplicate_private_notice', 'This e-mail is registered for this event. For privacy, open the confirmation on the browser used to register or enable e-mail OTP to verify ownership and retrieve the pass QR code.')}
            </p>
          </div>
        ) : registeredData ? (() => {
          const regTimeText = registeredData.registered_at
            ? new Date(registeredData.registered_at).toLocaleString()
            : ''
          const qrPassPayload = [
            'CSSC Event Registration Pass',
            `Event: ${event.title}`,
            `Registration ID: ${registeredData.id}`,
            `Time: ${regTimeText}`,
            ...(!emailField && registeredData.email ? [`E-mail: ${registeredData.email}`] : []),
            ...fields
              .map((field) => {
                const v = registeredData.custom_fields?.[field.id] ?? registeredData[field.id] ?? ''
                return v ? `${field.label}: ${v}` : ''
              })
              .filter(Boolean),
          ].join('\n')

          return (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-xl text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-4 border-2 border-emerald-400">
              <CheckCircle size={36} weight="fill" className="animate-pulse" />
            </div>

            <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {t('register.registered_event', 'Registered Event')}: {event.title}
            </span>

            <h1 className="text-2xl font-headline font-bold text-slate-900 mt-4 mb-2">
              {registeredData.already_registered
                ? t('register.already_registered_title', 'You are already registered')
                : t('register.confirmed_title')}
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
              {registeredData.already_registered
                ? t('register.already_registered_subtitle', 'Your registration has been updated below. Your saved details and QR code are shown here.')
                : t('register.confirmed_subtitle', 'Your registration is confirmed. Save your pass details below.')}
            </p>

            {/* Registration Ticket / Pass */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 text-left font-mono text-xs space-y-2 mb-6 max-w-lg mx-auto">
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500 shrink-0">{t('register.registered_event', 'Registered Event')}:</span>
                <span className="font-bold text-cyan-700 text-right">{event.title}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500 shrink-0">{t('register.conf_id')}:</span>
                <span className="font-bold text-slate-900 text-right break-all">{registeredData.id}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500 shrink-0">{t('register.registration_time', 'Registration Time')}:</span>
                <span className="font-semibold text-slate-800 text-right">{regTimeText}</span>
              </div>
              {!emailField && registeredData.email && (
                <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                  <span className="text-slate-500 shrink-0">{t('register.email', 'E-mail')}:</span>
                  <span className="font-semibold text-slate-900 text-right break-words">{registeredData.email}</span>
                </div>
              )}
              {fields.map((field) => {
                const val =
                  registeredData.custom_fields?.[field.id] ??
                  registeredData[field.id] ??
                  ''
                if (!val) return null
                return (
                  <div key={field.id} className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                    <span className="text-slate-500 shrink-0">{resolveFieldLabel(field)}:</span>
                    <span className="font-semibold text-slate-900 text-right break-words">{val}</span>
                  </div>
                )
              })}
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{t('register.workshop_datetime')}:</span>
                <span className="font-bold text-cyan-700">
                  {event.date}
                  {event.status === 'upcoming' && event.start_time ? ` · ${t('spotlight.starts')} ${event.start_time}` : ''}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">{t('register.location')}:</span>
                <span className="text-slate-800">{event.location}</span>
              </div>
            </div>

            {/* Pass QR Code (Click to enlarge in standard QR Modal) */}
            <div className="flex flex-col items-center mb-6">
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="cursor-pointer transition-transform hover:scale-[1.03] focus:outline-none"
                title={t('events.qr_click_enlarge', 'Click to enlarge QR code')}
              >
                <QrCodeWithLogo
                  url={qrPassPayload}
                  size={200}
                  filename={`pass-${registeredData.id}.png`}
                />
              </button>
              <p className="text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 mt-3 max-w-md">
                {t('register.qr_save_hint', 'It is recommended to save or download this QR code, just in case.')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-mono text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
              >
                {t('register.return_home')}
              </Link>
            </div>

            <QrCodeModal
              isOpen={qrOpen}
              onClose={() => setQrOpen(false)}
              url={qrPassPayload}
              title={event.title}
              subtitle={t('register.qr_pass_subtitle', 'Official event registration pass QR code')}
            />
          </div>
          )
        })() : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Event Header Banner */}
            <div className="bg-[#0e1e2e] text-white p-6 sm:p-8 relative">
              <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 backdrop-blur-xs text-[11px] font-mono text-cyan-300 font-semibold mb-3 border border-white/10">
                  <ShieldCheck size={14} />
                  <span>{t('register.official_badge')}</span>
                </div>

                <h1
                  className="text-2xl sm:text-3xl font-headline font-black tracking-tight mb-3 text-white"
                  style={{ color: '#ffffff' }}
                >
                  {event.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <CalendarBlank size={16} className="text-cyan-400" />
                    <span>{event.date}</span>
                  </div>
                  {event.status === 'upcoming' && event.start_time && (
                    <div className="flex items-center gap-1.5 text-cyan-300">
                      <Clock size={16} className="text-cyan-400" />
                      <span>{t('spotlight.starts')} {event.start_time}</span>
                    </div>
                  )}
                  {event.status === 'started' && (
                    <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      <span>{t('spotlight.started')}</span>
                    </div>
                  )}
                  {Boolean(event.duration_days && event.duration_days > 0) && (
                    <div className="flex items-center gap-1.5">
                      <span>({event.duration_days} {event.duration_days > 1 ? t('events.days') : t('events.day_session')})</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <MapPin size={16} className="text-cyan-400" />
                    <span>{event.location}</span>
                  </div>
                </div>

                {event.description && (
                  <p className="mt-4 text-xs sm:text-sm text-slate-300 font-normal leading-relaxed border-t border-white/10 pt-3 whitespace-pre-line">
                    <LinkifiedText
                      text={event.description}
                      linkClassName="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 font-medium"
                    />
                  </p>
                )}
              </div>
            </div>

            {/* Registration Form / Closed / Full Banner */}
            <div className="p-6 sm:p-8">
              {!event.registration_enabled ? (
                <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <WarningCircle size={32} className="text-amber-600 mx-auto mb-2" />
                  <h3 className="text-base font-headline font-bold text-amber-900 mb-1">
                    {t('register.closed_title')}
                  </h3>
                  <p className="text-xs text-amber-700 font-mono">
                    {t('register.closed_desc')}
                  </p>
                </div>
              ) : event.is_full && event.anti_spam_mode !== 'university_email_otp' ? (
                <div className="p-6 rounded-xl bg-rose-50 border border-rose-200 text-center">
                  <WarningCircle size={32} className="text-rose-600 mx-auto mb-2" />
                  <h3 className="text-base font-headline font-bold text-rose-900 mb-1">
                    {t('register.places_full_title', 'Places Are Full')}
                  </h3>
                  <p className="text-xs text-rose-700 font-mono">
                    {t('register.places_full_desc', 'All available seats for this event have been filled.')}
                  </p>
                </div>
              ) : emailOtpEnabled && !verifiedEmail ? (
                <div className="max-w-xl mx-auto space-y-5">
                  <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-cyan-700 border border-cyan-200">
                        <EnvelopeSimple size={20} />
                      </div>
                      <div>
                        <h2 className="text-base font-headline font-bold text-slate-900">{t('event_otp.step1_title')}</h2>
                        <p className="mt-1 text-xs font-mono text-slate-600">{t('event_otp.step1_desc')}</p>
                      </div>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono flex items-center gap-2">
                      <WarningCircle size={18} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="registration-verification-email" className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1.5">{t('event_otp.email_label')}</label>
                    <input
                      id="registration-verification-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={verificationEmail}
                      onChange={(e) => {
                        const nextEmail = e.target.value
                        setVerificationEmail(nextEmail)
                        if (nextEmail.trim().toLowerCase() !== verifiedEmail) {
                          setVerifiedEmail('')
                          window.sessionStorage.removeItem(otpSessionEmailKey)
                        }
                        setOtpSentFor('')
                        setOtpCode('')
                        setCaptchaToken('')
                        setCaptchaResetKey((current) => current + 1)
                        setResendAvailableAt(0)
                        setErrorMsg('')
                      }}
                      placeholder={t('event_otp.email_placeholder')}
                      className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:border-cyan-500 bg-white"
                    />
                    <p className="mt-1 text-[11px] font-mono text-slate-500">{t('event_otp.allowed_services').replace('{services}', allowedEmailServices)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {turnstileEnabled && !codeSentForCurrentEmail && (
                      <div className="w-full rounded-xl border border-slate-200 bg-white p-3">
                        <p className="mb-2 text-xs font-mono text-slate-600">{t('event_otp.captcha_send')}</p>
                        <TurnstileWidget
                          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''}
                          action="event_otp"
                          resetKey={captchaResetKey}
                          onToken={setCaptchaToken}
                        />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={sendingOtp || (turnstileEnabled && !codeSentForCurrentEmail && !captchaToken) || !otpEmail || (codeSentForCurrentEmail && resendCountdown > 0)}
                      className="rounded-lg bg-slate-900 px-4 py-2.5 text-white text-xs font-mono font-bold hover:bg-slate-800 disabled:opacity-50"
                    >
                      {sendingOtp
                        ? t('event_otp.sending_code')
                        : codeSentForCurrentEmail && resendCountdown > 0
                          ? t('event_otp.resend_in').replace('{time}', `${Math.floor(resendCountdown / 60)}:${String(resendCountdown % 60).padStart(2, '0')}`)
                          : codeSentForCurrentEmail
                            ? t('event_otp.resend_code')
                            : t('event_otp.send_code')}
                    </button>
                    {codeSentForCurrentEmail && <span className="text-xs text-emerald-700 font-mono">{t('event_otp.code_sent')}</span>}
                  </div>

                  {codeSentForCurrentEmail && (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <label htmlFor="registration-otp-code" className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1.5">{t('event_otp.code_label')}</label>
                        <input
                          id="registration-otp-code"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder={t('event_otp.code_placeholder')}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-mono tracking-[0.3em] focus:outline-none focus:border-cyan-500 bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={submitting || otpCode.length !== 6}
                        className="w-full rounded-lg bg-cyan-700 px-4 py-2.5 text-white text-xs font-mono font-bold hover:bg-cyan-800 disabled:opacity-50"
                      >
                        {submitting ? t('event_otp.verifying') : t('event_otp.verify_continue')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate={event.anti_spam_mode === 'university_email_otp'} className="space-y-4">
                  <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-headline font-bold text-slate-900">
                        {emailOtpEnabled ? t('event_otp.step2_title') : t('register.title')}
                      </h2>
                      <p className="text-xs text-slate-500 font-mono">
                        {t('register.subtitle')}
                      </p>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono flex items-center gap-2">
                      <WarningCircle size={18} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {emailOtpEnabled && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                      <p className="text-xs font-mono text-emerald-800">{t('event_otp.verified_email').replace('{email}', verifiedEmail)}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedEmail('')
                          setVerificationEmail('')
                          window.sessionStorage.removeItem(otpSessionEmailKey)
                          setOtpSentFor('')
                          setOtpCode('')
                          setCaptchaToken('')
                          setCaptchaResetKey((current) => current + 1)
                          setResendAvailableAt(0)
                          setErrorMsg('')
                        }}
                        className="text-xs font-mono font-bold text-cyan-800 hover:underline"
                      >
                        {t('event_otp.change_email')}
                      </button>
                    </div>
                  )}

                  {/* Dynamic Event Registration Fields */}
                  {fields.map((field) => {
                    const kind = getFieldTitleKind(field.label)
                    const labelText = resolveFieldLabel(field)
                    const isEmailField = isEmailRegistrationField(field)
                    const val = formValues[field.id] ?? ''
                    const handleChange = (nextVal: string) =>
                      setFormValues((prev) => ({ ...prev, [field.id]: nextVal }))

                    const resolvedPlaceholder =
                      kind === 'fullname'
                        ? 'e.g. Amine BENALI'
                        : kind === 'degree'
                        ? 'e.g. L2 Informatique / M1 Intelligence Artificielle'
                        : kind === 'email'
                        ? 'you@example.com'
                        : ''

                    if (field.type === 'textarea') {
                      return (
                        <div key={field.id}>
                          <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                            {labelText} {field.required ? '*' : ''}
                          </label>
                          <textarea
                            rows={3}
                            required={field.required}
                            value={val}
                            onChange={(e) => handleChange(e.target.value)}
                            placeholder={resolvedPlaceholder}
                            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500 bg-white"
                          />
                        </div>
                      )
                    }

                    if (field.type === 'select') {
                      const opts = field.options && field.options.length > 0 ? field.options : ['Option 1', 'Option 2']
                      return (
                        <div key={field.id}>
                          <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                            {labelText} {field.required ? '*' : ''}
                          </label>
                          <select
                            required={field.required}
                            value={val}
                            onChange={(e) => handleChange(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500 bg-white"
                          >
                            <option value="">{t('register.select_placeholder', 'Select an option...')}</option>
                            {opts.map((opt, oIdx) => (
                              <option key={oIdx} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )
                    }

                    if (field.type === 'radio') {
                      const opts = field.options && field.options.length > 0 ? field.options : ['Option 1', 'Option 2']
                      return (
                        <div key={field.id}>
                          <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1.5">
                            {labelText} {field.required ? '*' : ''}
                          </label>
                          <div className="space-y-2">
                            {opts.map((opt, oIdx) => (
                              <label
                                key={oIdx}
                                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                                  val === opt
                                    ? 'bg-cyan-50 border-cyan-400 text-cyan-900 font-semibold'
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`reg_${field.id}`}
                                  value={opt}
                                  required={field.required && oIdx === 0}
                                  checked={val === opt}
                                  onChange={() => handleChange(opt)}
                                  className="accent-cyan-600"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )
                    }

                    if (field.type === 'checkbox') {
                      const opts = field.options || []
                      if (opts.length === 0) {
                        const checked = val === 'Yes'
                        return (
                          <div key={field.id}>
                            <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-800 cursor-pointer">
                              <input
                                type="checkbox"
                                required={field.required}
                                checked={checked}
                                onChange={(e) => handleChange(e.target.checked ? 'Yes' : '')}
                                className="accent-cyan-600 w-4 h-4"
                              />
                              <span className="font-semibold text-xs font-mono uppercase text-slate-700">
                                {labelText} {field.required ? '*' : ''}
                              </span>
                            </label>
                          </div>
                        )
                      }

                      const selectedArr = val
                        ? val.split(',').map((s) => s.trim()).filter(Boolean)
                        : []

                      return (
                        <div key={field.id}>
                          <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1.5">
                            {labelText} {field.required ? '*' : ''}
                          </label>
                          <div className="space-y-2">
                            {opts.map((opt, oIdx) => {
                              const isChecked = selectedArr.includes(opt)
                              return (
                                <label
                                  key={oIdx}
                                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                                    isChecked
                                      ? 'bg-cyan-50 border-cyan-400 text-cyan-900 font-semibold'
                                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => {
                                      const next = e.target.checked
                                        ? [...selectedArr, opt]
                                        : selectedArr.filter((x) => x !== opt)
                                      handleChange(next.join(', '))
                                    }}
                                    className="accent-cyan-600 w-4 h-4"
                                  />
                                  <span>{opt}</span>
                                </label>
                              )
                            })}
                          </div>
                        </div>
                      )
                    }

                    const leftIcon =
                      kind === 'fullname' ? (
                        <User size={18} />
                      ) : kind === 'degree' ? (
                        <GraduationCap size={18} />
                      ) : kind === 'email' ? (
                        <EnvelopeSimple size={18} />
                      ) : null

                    return (
                      <div key={field.id}>
                        <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                          {labelText} {field.required ? '*' : ''}
                        </label>
                        <div className="relative">
                          {leftIcon && (
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                              {leftIcon}
                            </div>
                          )}
                          <input
                            type={isEmailField ? 'email' : 'text'}
                            required={field.required}
                            value={val}
                            onChange={(e) => handleChange(e.target.value)}
                            placeholder={resolvedPlaceholder}
                            className={`w-full ${leftIcon ? 'pl-10' : 'pl-3.5'} pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500 bg-white ${
                              isEmailField ? 'font-mono' : ''
                            }`}
                          />
                        </div>
                        {kind === 'degree' && (
                          <p className="text-[11px] text-slate-400 font-mono mt-1">
                            {t('register.degree_hint')}
                          </p>
                        )}
                      </div>
                    )
                  })}

                  {/* Submission Notice & Button */}
                  <div className="pt-3">
                    {turnstileEnabled && !emailOtpEnabled && (
                      <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3">
                        <p className="mb-2 text-xs font-mono text-slate-600">{t('event_otp.captcha_submit')}</p>
                        <TurnstileWidget
                          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''}
                          action="event_register"
                          resetKey={captchaResetKey}
                          onToken={setCaptchaToken}
                        />
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting || (turnstileEnabled && !emailOtpEnabled && !captchaToken)}
                      className="w-full py-3 px-5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>{t('register.submitting')}</span>
                        </>
                      ) : (
                        <span>{t('register.submit')}</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
