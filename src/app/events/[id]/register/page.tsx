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
import { useParams } from 'next/navigation'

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
}

export default function EventRegisterPage() {
  const params = useParams<{ id: string }>()
  const { t } = useLanguage()
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [form, setForm] = useState({
    name: '',
    degree: '',
    email: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [registeredData, setRegisteredData] = useState<any | null>(null)

  useEffect(() => {
    async function loadEvent() {
      try {
        const res = await fetch(`/api/events/${params.id}/register`)
        if (res.ok) {
          const data = await res.json()
          setEvent(data)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)

    try {
      const res = await fetch(`/api/events/${params.id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (res.ok && data.success) {
        setRegisteredData(data.participant)
      } else {
        setErrorMsg(data.error || 'Failed to submit registration. Please check your information.')
      }
    } catch {
      setErrorMsg('Network or server error. Please try again.')
    } finally {
      setSubmitting(false)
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
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200/80">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-600 hover:text-cyan-700 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{t('register.back_link')}</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 relative rounded-xl overflow-hidden">
              <Image src={logo} alt="CSSC Logo" width={36} height={36} className="object-contain rounded-xl" />
            </div>
            <span className="font-headline font-black text-slate-900 tracking-tight text-lg">
              CSSC SAIDA
            </span>
          </div>
        </div>

        {/* Success Confirmation Card */}
        {registeredData ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-xl text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
              <CheckCircle size={36} weight="fill" />
            </div>

            <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {t('register.confirmed_title')}
            </span>

            <h1 className="text-2xl font-headline font-bold text-slate-900 mt-4 mb-2">
              {t('register.confirmed_title')}
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
              Thank you, <strong className="text-slate-900">{registeredData.name}</strong>. Your seat for{' '}
              <strong className="text-cyan-700">{event.title}</strong> has been successfully booked.
            </p>

            {/* Registration Ticket / Pass */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 text-left font-mono text-xs space-y-2 mb-6 max-w-lg mx-auto">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{t('register.attendee')}:</span>
                <span className="font-bold text-slate-900">{registeredData.name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{t('register.degree_level')}:</span>
                <span className="font-semibold text-slate-800">{registeredData.degree}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{t('register.email')}:</span>
                <span className="font-semibold text-slate-800">{registeredData.email}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{t('register.workshop_datetime')}:</span>
                <span className="font-bold text-cyan-700">
                  {event.date}
                  {event.status === 'upcoming' && event.start_time ? ` · ${t('spotlight.starts')} ${event.start_time}` : ''}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{t('register.location')}:</span>
                <span className="text-slate-800">{event.location}</span>
              </div>
              <div className="flex justify-between pt-1 text-[11px]">
                <span className="text-slate-400">{t('register.conf_id')}:</span>
                <span className="text-slate-500">{registeredData.id}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-mono text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
              >
                {t('register.return_home')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Event Header Banner */}
            <div className="bg-[#0e1e2e] text-white p-6 sm:p-8 relative">
              <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 backdrop-blur-xs text-[11px] font-mono text-cyan-300 font-semibold mb-3 border border-white/10">
                  <ShieldCheck size={14} />
                  <span>{t('register.official_badge')}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-headline font-black tracking-tight mb-3">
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
                  <p className="mt-4 text-xs sm:text-sm text-slate-300 font-normal leading-relaxed border-t border-white/10 pt-3">
                    {event.description}
                  </p>
                )}
              </div>
            </div>

            {/* Registration Form / Closed Banner */}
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
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-lg font-headline font-bold text-slate-900">
                      {t('register.title')}
                    </h2>
                    <p className="text-xs text-slate-500 font-mono">
                      {t('register.subtitle')}
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono flex items-center gap-2">
                      <WarningCircle size={18} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                      {t('register.fullname')} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User size={18} />
                      </div>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Amine BENALI"
                        className="w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500 bg-white"
                      />
                    </div>
                  </div>

                  {/* Degree / Academic Level */}
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                      {t('register.degree')} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <GraduationCap size={18} />
                      </div>
                      <input
                        type="text"
                        required
                        value={form.degree}
                        onChange={(e) => setForm({ ...form, degree: e.target.value })}
                        placeholder="e.g. L2 Informatique / M1 Intelligence Artificielle / Telecom"
                        className="w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500 bg-white"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-1">
                      {t('register.degree_hint')}
                    </p>
                  </div>

                  {/* University Email */}
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                      {t('register.email')} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <EnvelopeSimple size={18} />
                      </div>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="student.name@univ-saida.dz"
                        className="w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500 bg-white font-mono"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-1">
                      {t('register.email_hint')}
                    </p>
                  </div>

                  {/* Submission Notice & Button */}
                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={submitting}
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
