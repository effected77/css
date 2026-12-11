'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import { useLanguage } from '@/context/LanguageContext'
import { QuizMode, QuizOption } from '@/types/quiz'
import {
  Lightning,
  Timer,
  Clock,
  Trophy,
  CheckCircle,
  XCircle,
  WarningCircle,
  LockKey,
  Users,
  ArrowRight,
  ArrowLeft,
  Hourglass,
  Medal,
  ArrowCounterClockwise,
  Translate,
} from '@phosphor-icons/react'

interface NormalizedQuestion {
  id: string
  question: string
  image_url?: string
  image_large?: boolean
  image_scale?: number
  audio_url?: string
  video_url?: string
  options: QuizOption[]
  correct_answer?: number
  points?: number
  index: number
  total: number
}

interface Participant {
  id: string
  name: string
  score: number
  correct_count: number
  total_questions: number
  total_time_seconds: number
  rank?: number
}

interface SessionData {
  id: string
  title: string
  description: string
  quiz_mode?: QuizMode
  allow_retake?: boolean
  show_answer_immediately?: boolean
  randomize_options?: boolean
  starting_time: number
  time_per_question: number
  time_between_questions: number
  state: 'closed' | 'waiting' | 'started' | 'finished' | 'winners'
  quiz_started_at?: string | null
  serverTimeMs?: number
  totalQuestions: number
  registeredCount: number
  phaseData?: {
    state: string
    phase?: 'starting' | 'question' | 'between'
    questionIndex?: number
    totalQuestions?: number
    timeRemainingMs?: number
    timeTotalMs?: number
    phaseElapsedMs?: number
  }
  currentQuestion?: NormalizedQuestion | null
  standardQuestions?: NormalizedQuestion[] | null
  winners_revealed?: boolean
  participants?: Participant[] | null
}

interface StandardResultItem {
  question_index: number
  id: string
  question: string
  image_url?: string
  image_large?: boolean
  image_scale?: number
  audio_url?: string
  video_url?: string
  options: QuizOption[]
  selected_option: number | null
  correct_answer: number
  is_correct: boolean
  points: number
}

interface StandardSubmissionResult {
  correct_count: number
  total_questions: number
  score: number
  results: StandardResultItem[]
}

function normalizeClientOption(opt: string | QuizOption): QuizOption {
  if (typeof opt === 'string') return { text: opt }
  return {
    text: opt?.text || '',
    image_url: opt?.image_url || undefined,
    image_large: Boolean(opt?.image_large) || undefined,
    image_scale: typeof opt?.image_scale === 'number' ? opt.image_scale : undefined,
    audio_url: opt?.audio_url || undefined,
    video_url: opt?.video_url || undefined,
  }
}

function QuizMediaBlock({
  imageUrl,
  audioUrl,
  videoUrl,
  compact = false,
  large = false,
  scale = 100,
}: {
  imageUrl?: string
  audioUrl?: string
  videoUrl?: string
  compact?: boolean
  large?: boolean
  scale?: number
}) {
  if (!imageUrl && !audioUrl && !videoUrl) return null
  const clampedScale = Math.min(200, Math.max(30, scale || 100))
  const baseMaxPx = compact ? 160 : 288
  const scaledMaxPx = Math.round(baseMaxPx * (clampedScale / 100))

  return (
    <div className={`flex flex-col gap-2 ${compact ? 'mt-2' : 'mb-5'}`}>
      {imageUrl && (
        <div
          className={`overflow-hidden rounded-xl border border-slate-700/80 bg-[#08121d] flex items-center justify-center ${
            large ? 'w-full' : 'mx-auto'
          }`}
        >
          <img
            src={imageUrl}
            alt="Quiz media"
            className="object-contain"
            style={{
              width: large ? `${clampedScale}%` : 'auto',
              maxWidth: '100%',
              maxHeight: `${scaledMaxPx}px`,
            }}
          />
        </div>
      )}
      {videoUrl && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`overflow-hidden rounded-xl border border-slate-700/80 bg-[#08121d] ${
            compact ? 'max-h-48' : 'max-h-80 mx-auto w-full'
          }`}
        >
          <video
            controls
            preload="metadata"
            src={videoUrl}
            className={`w-full object-contain ${compact ? 'max-h-48' : 'max-h-80'}`}
          />
        </div>
      )}
      {audioUrl && (
        <div onClick={(e) => e.stopPropagation()} className="w-full">
          <audio
            controls
            preload="metadata"
            src={audioUrl}
            className={`w-full ${compact ? 'h-9' : 'h-10'} rounded-lg`}
          />
        </div>
      )}
    </div>
  )
}

function LanguageSwitcherPill() {
  const { language, setLanguage } = useLanguage()
  return (
    <div className="inline-flex items-center gap-1 bg-[#0e1e2e]/90 border border-slate-700/80 rounded-full px-2 py-1 text-[11px] font-mono shadow-md">
      <Translate size={13} className="text-cyan-400 mx-1" />
      {(['en', 'fr', 'ar'] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setLanguage(lang)}
          className={`px-2 py-0.5 rounded-full uppercase font-bold transition-colors cursor-pointer ${
            language === lang
              ? 'bg-cyan-400 text-slate-950'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang}
        </button>
      ))}
    </div>
  )
}

export default function QuizPage() {
  const params = useParams()
  const quizId = String(params.id)
  const { t, isRTL } = useLanguage()

  const [loadingInitial, setLoadingInitial] = useState(true)
  const [session, setSession] = useState<SessionData | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  // Player identity (shared name + live playerId)
  const [playerName, setPlayerName] = useState('')
  const [playerId, setPlayerId] = useState<string | null>(null)
  const [registering, setRegistering] = useState(false)
  const [registerError, setRegisterError] = useState('')

  // Live Quiz local state
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [lockedOption, setLockedOption] = useState<number | null>(null)
  const [locking, setLocking] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number | null>(null)

  const questionStartTimeRef = useRef<number>(Date.now())
  const hasAutoLockedRef = useRef<boolean>(false)
  const serverOffsetMsRef = useRef<number>(0)
  const hasSyncedClockRef = useRef<boolean>(false)
  const lastTransitionKeyRef = useRef<string>('')
  const [nowSyncedMs, setNowSyncedMs] = useState<number>(Date.now())

  // Standard Solo Quiz state
  const [soloPhase, setSoloPhase] = useState<'intro' | 'starting' | 'active' | 'between' | 'results'>('intro')
  const [soloQIndex, setSoloQIndex] = useState(0)
  const [soloAnswers, setSoloAnswers] = useState<Record<number, number>>({})
  const [soloLocked, setSoloLocked] = useState<Record<number, boolean>>({})
  const [soloOptionOrder, setSoloOptionOrder] = useState<Record<number, number[]>>({})
  const [soloCountdown, setSoloCountdown] = useState(0)
  const [soloSubmitting, setSoloSubmitting] = useState(false)
  const [soloSubmitError, setSoloSubmitError] = useState('')
  const [soloResult, setSoloResult] = useState<StandardSubmissionResult | null>(null)

  // Load player & saved standard solo result from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedId = localStorage.getItem(`quiz_player_id_${quizId}`)
      const storedName = localStorage.getItem(`quiz_player_name_${quizId}`)
      if (storedId) setPlayerId(storedId)
      if (storedName) setPlayerName(storedName)

      const storedSoloResult = localStorage.getItem(`quiz_solo_result_${quizId}`)
      if (storedSoloResult) {
        try {
          const parsed: StandardSubmissionResult = JSON.parse(storedSoloResult)
          if (parsed && Array.isArray(parsed.results)) {
            setSoloResult(parsed)
            setSoloPhase('results')
          }
        } catch {
          // ignore malformed stored result
        }
      }
    }
  }, [quizId])

  const fetchSession = async () => {
    try {
      const reqStart = Date.now()
      const res = await fetch(`/api/quizzes/${quizId}/session`, { cache: 'no-store' })
      const reqEnd = Date.now()
      if (!res.ok) {
        setErrorMsg(res.status === 404 ? t('quiz.not_found_title') : 'Failed to load quiz session.')
        return
      }
      const data: SessionData = await res.json()
      if (typeof data.serverTimeMs === 'number') {
        const clientMid = reqStart + (reqEnd - reqStart) / 2
        const sampleOffset = data.serverTimeMs - clientMid
        if (!hasSyncedClockRef.current || Math.abs(sampleOffset - serverOffsetMsRef.current) > 1000) {
          serverOffsetMsRef.current = sampleOffset
          hasSyncedClockRef.current = true
        } else {
          serverOffsetMsRef.current = serverOffsetMsRef.current * 0.7 + sampleOffset * 0.3
        }
        setNowSyncedMs(Date.now() + serverOffsetMsRef.current)
      }
      setSession(data)
      setErrorMsg('')
    } catch {
      // keep polling on transient errors
    } finally {
      setLoadingInitial(false)
    }
  }

  // Initial fetch + polling
  useEffect(() => {
    fetchSession()
    if (session?.quiz_mode === 'standard') {
      if (session?.state !== 'waiting') return
      const waitTimer = setInterval(fetchSession, 2000)
      return () => clearInterval(waitTimer)
    }
    const pollIntervalMs =
      session?.state === 'waiting' || session?.phaseData?.phase === 'starting' ? 500 : 1000
    const timer = setInterval(fetchSession, pollIntervalMs)
    return () => clearInterval(timer)
  }, [quizId, session?.quiz_mode, session?.state, session?.phaseData?.phase])

  // High-resolution 100ms synchronized clock ticker when live quiz is started
  useEffect(() => {
    if (session?.quiz_mode === 'standard' || session?.state !== 'started') return
    setNowSyncedMs(Date.now() + serverOffsetMsRef.current)
    const ticker = setInterval(() => {
      setNowSyncedMs(Date.now() + serverOffsetMsRef.current)
    }, 100)
    return () => clearInterval(ticker)
  }, [session?.quiz_mode, session?.state])

  // --- STANDARD SOLO QUIZ TIMERS ---
  const standardQuestions = session?.standardQuestions || []

  const submitStandardQuiz = async (answersOverride?: Record<number, number>) => {
    if (!session) return
    const finalAnswersMap = answersOverride ?? soloAnswers
    setSoloSubmitting(true)
    setSoloSubmitError('')
    try {
      const payloadAnswers = standardQuestions.map((_, idx) => ({
        question_index: idx,
        selected_option: finalAnswersMap[idx] !== undefined ? finalAnswersMap[idx] : null,
      }))
      const res = await fetch(`/api/quizzes/${quizId}/submit-standard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: playerName.trim() || undefined,
          answers: payloadAnswers,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSoloSubmitError(data.error || t('quiz.error_submit'))
      } else {
        setSoloResult(data)
        setSoloPhase('results')
        if (typeof window !== 'undefined') {
          localStorage.setItem(`quiz_solo_result_${quizId}`, JSON.stringify(data))
          if (playerName.trim()) {
            localStorage.setItem(`quiz_player_name_${quizId}`, playerName.trim())
          }
        }
      }
    } catch {
      setSoloSubmitError(t('quiz.error_submit'))
    } finally {
      setSoloSubmitting(false)
    }
  }

  // Optional countdown for standard quiz when timers > 0
  useEffect(() => {
    if (session?.quiz_mode !== 'standard') return

    if (soloPhase === 'starting') {
      if (soloCountdown <= 0) {
        setSoloQIndex(0)
        setSoloPhase('active')
        if ((session.time_per_question ?? 0) > 0) {
          setSoloCountdown(session.time_per_question)
        }
        return
      }
      const timer = setTimeout(() => setSoloCountdown((c) => c - 1), 1000)
      return () => clearTimeout(timer)
    }

    if (soloPhase === 'active' && (session.time_per_question ?? 0) > 0) {
      if (soloCountdown <= 0) {
        // Time up on this question
        if (soloQIndex + 1 >= standardQuestions.length) {
          submitStandardQuiz()
        } else if ((session.time_between_questions ?? 0) > 0) {
          setSoloCountdown(session.time_between_questions)
          setSoloPhase('between')
        } else {
          setSoloQIndex((i) => i + 1)
          setSoloCountdown(session.time_per_question)
        }
        return
      }
      const timer = setTimeout(() => setSoloCountdown((c) => c - 1), 1000)
      return () => clearTimeout(timer)
    }

    if (soloPhase === 'between') {
      if (soloCountdown <= 0) {
        setSoloQIndex((i) => i + 1)
        setSoloPhase('active')
        if ((session.time_per_question ?? 0) > 0) {
          setSoloCountdown(session.time_per_question)
        }
        return
      }
      const timer = setTimeout(() => setSoloCountdown((c) => c - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [session?.quiz_mode, soloPhase, soloCountdown, soloQIndex, standardQuestions.length])

  const buildSoloOptionOrder = (questionsList: NormalizedQuestion[], randomize: boolean) => {
    const orderMap: Record<number, number[]> = {}
    questionsList.forEach((q, qIdx) => {
      const indices = q.options.map((_, i) => i)
      if (randomize && indices.length > 1) {
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          ;[indices[i], indices[j]] = [indices[j], indices[i]]
        }
      }
      orderMap[qIdx] = indices
    })
    return orderMap
  }

  const handleStartSoloQuiz = (e: React.FormEvent) => {
    e.preventDefault()
    if (!session) return
    setSoloAnswers({})
    setSoloLocked({})
    setSoloOptionOrder(buildSoloOptionOrder(standardQuestions, Boolean(session.randomize_options)))
    setSoloResult(null)
    setSoloSubmitError('')
    setSoloQIndex(0)
    const startSec = Math.max(0, session.starting_time ?? 0)
    if (startSec > 0) {
      setSoloCountdown(startSec)
      setSoloPhase('starting')
    } else {
      setSoloPhase('active')
      if ((session.time_per_question ?? 0) > 0) {
        setSoloCountdown(session.time_per_question)
      }
    }
  }

  const handleSoloNext = () => {
    if (!session) return
    if (soloQIndex + 1 >= standardQuestions.length) {
      submitStandardQuiz()
      return
    }
    const breakSec = Math.max(0, session.time_between_questions ?? 0)
    if (breakSec > 0) {
      setSoloCountdown(breakSec)
      setSoloPhase('between')
    } else {
      setSoloQIndex((i) => i + 1)
      if ((session.time_per_question ?? 0) > 0) {
        setSoloCountdown(session.time_per_question)
      }
    }
  }

  // --- LIVE QUIZ TIMING & HANDLERS ---
  const getSyncedTiming = () => {
    if (!session || session.state !== 'started' || !session.quiz_started_at) {
      return {
        phase: session?.phaseData?.phase,
        questionIndex: session?.phaseData?.questionIndex ?? -1,
        timeRemainingMs: session?.phaseData?.timeRemainingMs ?? 0,
        timeTotalMs: session?.phaseData?.timeTotalMs ?? 0,
        finishedByClock: session?.phaseData?.state === 'finished',
      }
    }

    const startTimeMs = Date.parse(session.quiz_started_at)
    if (isNaN(startTimeMs)) {
      return {
        phase: session.phaseData?.phase,
        questionIndex: session.phaseData?.questionIndex ?? -1,
        timeRemainingMs: session.phaseData?.timeRemainingMs ?? 0,
        timeTotalMs: session.phaseData?.timeTotalMs ?? 0,
        finishedByClock: session.phaseData?.state === 'finished',
      }
    }

    const elapsedMs = Math.max(0, nowSyncedMs - startTimeMs)
    const startingMs = Math.max(0, session.starting_time ?? 20) * 1000
    const timePerQMs = Math.max(5, session.time_per_question || 20) * 1000
    const breakMs = Math.max(0, session.time_between_questions ?? 5) * 1000
    const cycleMs = timePerQMs + breakMs
    const totalQuestions = session.totalQuestions || 0

    if (elapsedMs < startingMs) {
      return {
        phase: 'starting' as const,
        questionIndex: -1,
        timeRemainingMs: Math.max(0, startingMs - elapsedMs),
        timeTotalMs: startingMs,
        finishedByClock: false,
      }
    }

    const activeElapsedMs = elapsedMs - startingMs
    const totalDurationMs = totalQuestions * timePerQMs + Math.max(0, totalQuestions - 1) * breakMs

    if (activeElapsedMs >= totalDurationMs) {
      return {
        phase: undefined,
        questionIndex: totalQuestions,
        timeRemainingMs: 0,
        timeTotalMs: 0,
        finishedByClock: true,
      }
    }

    const qIdx = Math.floor(activeElapsedMs / cycleMs)
    const offset = activeElapsedMs % cycleMs

    if (offset < timePerQMs) {
      return {
        phase: 'question' as const,
        questionIndex: qIdx,
        timeRemainingMs: Math.max(0, timePerQMs - offset),
        timeTotalMs: timePerQMs,
        finishedByClock: false,
      }
    }

    return {
      phase: 'between' as const,
      questionIndex: qIdx,
      timeRemainingMs: Math.max(0, cycleMs - offset),
      timeTotalMs: breakMs,
      finishedByClock: false,
    }
  }

  const syncedTiming = getSyncedTiming()

  useEffect(() => {
    if (!session || session.quiz_mode === 'standard' || session.state !== 'started') return
    const serverKey = `${session.phaseData?.state}:${session.phaseData?.phase}:${session.phaseData?.questionIndex}`
    const expectedState = syncedTiming.finishedByClock ? 'finished' : 'started'
    const expectedKey = `${expectedState}:${syncedTiming.phase}:${syncedTiming.questionIndex}`

    if (serverKey !== expectedKey && lastTransitionKeyRef.current !== expectedKey) {
      lastTransitionKeyRef.current = expectedKey
      fetchSession()
    }
  }, [
    session?.quiz_mode,
    session?.state,
    session?.phaseData?.state,
    session?.phaseData?.phase,
    session?.phaseData?.questionIndex,
    syncedTiming.phase,
    syncedTiming.questionIndex,
    syncedTiming.finishedByClock,
  ])

  useEffect(() => {
    if (session?.quiz_mode === 'standard') return
    if (session?.state !== 'started') {
      if (currentQuestionIndex !== null) {
        setCurrentQuestionIndex(null)
        setSelectedOption(null)
        setLockedOption(null)
        hasAutoLockedRef.current = false
      }
      lastTransitionKeyRef.current = ''
      return
    }

    if (session?.phaseData?.phase === 'question' && typeof session.phaseData.questionIndex === 'number') {
      const newIdx = session.phaseData.questionIndex
      if (currentQuestionIndex !== newIdx) {
        setCurrentQuestionIndex(newIdx)
        setSelectedOption(null)
        setLockedOption(null)
        hasAutoLockedRef.current = false
        questionStartTimeRef.current = Date.now() - (session.phaseData.phaseElapsedMs || 0)
      }
    }
  }, [session?.quiz_mode, session?.state, session?.phaseData?.phase, session?.phaseData?.questionIndex, currentQuestionIndex])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!playerName.trim()) return

    setRegistering(true)
    setRegisterError('')

    try {
      const res = await fetch(`/api/quizzes/${quizId}/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: playerName.trim() }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setPlayerId(data.player_id)
        if (typeof window !== 'undefined') {
          localStorage.setItem(`quiz_player_id_${quizId}`, data.player_id)
          localStorage.setItem(`quiz_player_name_${quizId}`, playerName.trim())
        }
        fetchSession()
      } else {
        setRegisterError(data.error || 'Failed to join quiz')
      }
    } catch {
      setRegisterError('Connection error. Please try again.')
    } finally {
      setRegistering(false)
    }
  }

  const handleLockAnswer = async (forceOption?: number) => {
    const optToLock = forceOption !== undefined ? forceOption : selectedOption
    if (optToLock === null || lockedOption !== null || !playerId || currentQuestionIndex === null) {
      return
    }

    setLocking(true)
    const timeTakenMs = Math.max(100, Date.now() - questionStartTimeRef.current)

    try {
      const res = await fetch(`/api/quizzes/${quizId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_id: playerId,
          question_index: currentQuestionIndex,
          selected_option: optToLock,
          time_taken_ms: timeTakenMs,
        }),
      })

      if (res.ok) {
        setLockedOption(optToLock)
      }
    } catch {
      setLockedOption(optToLock)
    } finally {
      setLocking(false)
    }
  }

  useEffect(() => {
    if (session?.quiz_mode === 'standard') return
    if (
      syncedTiming.phase === 'question' &&
      syncedTiming.timeRemainingMs <= 450 &&
      selectedOption !== null &&
      lockedOption === null &&
      !hasAutoLockedRef.current
    ) {
      hasAutoLockedRef.current = true
      handleLockAnswer(selectedOption)
    }
  }, [session?.quiz_mode, syncedTiming.phase, syncedTiming.timeRemainingMs, selectedOption, lockedOption])

  // --- RENDER STATES ---

  if (loadingInitial) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-xl font-headline font-bold text-white">{t('quiz.loading')}</h2>
      </div>
    )
  }

  if (errorMsg || !session) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="mb-6">
          <LanguageSwitcherPill />
        </div>
        <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-400 flex items-center justify-center mb-4">
          <WarningCircle size={36} />
        </div>
        <h2 className="text-2xl font-headline font-black text-white">{t('quiz.not_found_title')}</h2>
        <p className="text-sm text-slate-400 mt-2">{t('quiz.not_found_desc')}</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>{t('quiz.back_home')}</span>
        </Link>
      </div>
    )
  }

  if (session.state === 'closed') {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="mb-6">
          <LanguageSwitcherPill />
        </div>
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 text-slate-400 flex items-center justify-center mb-4">
          <LockKey size={36} />
        </div>
        <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
        <span className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-mono uppercase bg-rose-950 text-rose-300 border border-rose-800">
          {t('quiz.closed_title')}
        </span>
        <p className="text-sm text-slate-400 mt-4 leading-relaxed">{t('quiz.closed_desc')}</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>{t('quiz.back_home')}</span>
        </Link>
      </div>
    )
  }

  // =========================================================================
  // STANDARD SOLO QUIZ MODE
  // =========================================================================
  if (session.quiz_mode === 'standard') {
    if (session.state === 'waiting') {
      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="mb-6">
            <LanguageSwitcherPill />
          </div>
          <div className="w-16 h-16 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center mb-4">
            <Hourglass size={36} />
          </div>
          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <span className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-mono uppercase bg-amber-950 text-amber-300 border border-amber-800">
            {t('quiz.not_started_title')}
          </span>
          <p className="text-sm text-slate-400 mt-4 leading-relaxed">{t('quiz.not_started_desc')}</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{t('quiz.back_home')}</span>
          </Link>
        </div>
      )
    }

    if ((session.state === 'finished' || session.state === 'winners') && soloPhase !== 'results') {
      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="mb-6">
            <LanguageSwitcherPill />
          </div>
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 text-slate-400 flex items-center justify-center mb-4">
            <CheckCircle size={36} />
          </div>
          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <span className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-mono uppercase bg-slate-800 text-slate-300 border border-slate-700">
            {t('quiz.completed_title')}
          </span>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{t('quiz.back_home')}</span>
          </Link>
        </div>
      )
    }

    if (soloPhase === 'intro') {
      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md mb-4 flex justify-between items-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>{t('quiz.back_home')}</span>
            </Link>
            <LanguageSwitcherPill />
          </div>

          <div className="w-full max-w-md bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#08121d] border border-cyan-400/40 p-2 mb-3">
                <Image src={logo} alt="CSSC Logo" width={44} height={44} className="object-contain" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block mb-1">
                {t('quiz.solo_badge')}
              </span>
              <h1 className="text-2xl font-headline font-black text-white">{session.title}</h1>
              {session.description && (
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{session.description}</p>
              )}
            </div>

            <div className="bg-[#08121d] border border-slate-800 rounded-2xl p-4 mb-6 space-y-2 text-xs font-mono text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t('quiz.questions_count')}</span>
                <span className="font-bold text-white">{standardQuestions.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t('quiz.sec_per_q')}</span>
                <span className="font-bold text-cyan-400">
                  {(session.time_per_question ?? 0) > 0 ? `${session.time_per_question}s` : t('quiz.untimed')}
                </span>
              </div>
            </div>

            <form onSubmit={handleStartSoloQuiz} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-1.5">
                  {t('quiz.optional_name_label')}
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={t('quiz.name_placeholder')}
                  className="w-full bg-[#08121d] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-400 transition-colors font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={standardQuestions.length === 0}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-headline font-extrabold text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{t('quiz.start_solo_btn')}</span>
                <ArrowRight size={16} weight="bold" />
              </button>
            </form>
          </div>
        </div>
      )
    }

    if (soloPhase === 'starting') {
      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
          <div className="mb-4">
            <LanguageSwitcherPill />
          </div>
          <div className="w-full bg-[#0e1e2e] border border-cyan-500/40 rounded-3xl p-8 shadow-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold mb-4">
              {t('quiz.get_ready')}
            </div>
            <h2 className="text-2xl font-headline font-black text-white mb-6">{session.title}</h2>
            <div className="p-6 bg-[#08121d] border border-slate-800 rounded-2xl">
              <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 block mb-2">
                {t('quiz.starting_countdown')}
              </span>
              <div className="text-6xl font-headline font-black text-cyan-400 font-mono tabular-nums">
                {soloCountdown}s
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (soloPhase === 'between') {
      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-md mx-auto">
          <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 shadow-2xl">
            <h3 className="text-xl font-headline font-bold text-white mb-4">{t('quiz.next_question_in')}</h3>
            <div className="p-6 bg-[#08121d] border border-slate-800 rounded-2xl">
              <div className="text-4xl font-headline font-black text-cyan-400 font-mono">{soloCountdown}s</div>
            </div>
          </div>
        </div>
      )
    }

    if (soloPhase === 'active') {
      const q = standardQuestions[soloQIndex]
      const currentSelected = soloAnswers[soloQIndex] ?? null
      const isCurrentLocked = Boolean(soloLocked[soloQIndex])
      const isLast = soloQIndex + 1 >= standardQuestions.length
      const hasTimer = (session.time_per_question ?? 0) > 0
      const optionIndices =
        q && soloOptionOrder[soloQIndex]?.length === q.options.length
          ? soloOptionOrder[soloQIndex]
          : q
          ? q.options.map((_, idx) => idx)
          : []
      const showImmediate = Boolean(session.show_answer_immediately) && isCurrentLocked && typeof q?.correct_answer === 'number'

      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col max-w-3xl w-full mx-auto p-4 sm:p-6 justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <span className="flex items-center gap-1.5 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
                <Lightning size={14} weight="fill" />
                {t('quiz.question_label')} {soloQIndex + 1} {t('quiz.of_label')} {standardQuestions.length}
              </span>
              <LanguageSwitcherPill />
            </div>

            {hasTimer && (
              <div className="flex items-center justify-center mb-5">
                <div
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-2xl border font-mono font-black text-lg ${
                    soloCountdown <= 5
                      ? 'bg-rose-950/80 border-rose-700 text-rose-300 animate-bounce'
                      : 'bg-[#0e1e2e] border-slate-700 text-cyan-300'
                  }`}
                >
                  <Timer size={20} />
                  <span>{soloCountdown}s</span>
                </div>
              </div>
            )}
          </div>

          {q && (
            <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto">
              {q.question && (
                <h2 className="text-xl sm:text-2xl font-headline font-bold text-white leading-snug mb-5">
                  {q.question}
                </h2>
              )}

              <QuizMediaBlock imageUrl={q.image_url} audioUrl={q.audio_url} videoUrl={q.video_url} large={Boolean(q.image_large)} scale={q.image_scale} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {optionIndices.map((origIdx, dispIdx) => {
                  const rawOpt = q.options[origIdx]
                  const opt = normalizeClientOption(rawOpt)
                  const isSelected = currentSelected === origIdx
                  const isCorrectReveal = showImmediate && origIdx === q.correct_answer
                  const isWrongReveal = showImmediate && isSelected && origIdx !== q.correct_answer

                  let btnClass =
                    'bg-[#08121d] border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-800/40'
                  if (isCorrectReveal) {
                    btnClass = 'bg-emerald-950/60 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400 shadow-lg'
                  } else if (isWrongReveal) {
                    btnClass = 'bg-rose-950/60 border-rose-500 text-rose-100 ring-2 ring-rose-500 shadow-lg'
                  } else if (isSelected) {
                    btnClass = 'bg-cyan-500/20 border-cyan-400 text-cyan-100 ring-2 ring-cyan-400 shadow-lg'
                  }

                  return (
                    <button
                      key={origIdx}
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => {
                        if (isCurrentLocked) return
                        setSoloAnswers((prev) => ({ ...prev, [soloQIndex]: origIdx }))
                      }}
                      className={`p-4 rounded-2xl border text-start transition-all flex flex-col gap-2 text-sm font-medium ${
                        isCurrentLocked ? 'cursor-default' : 'cursor-pointer'
                      } ${btnClass}`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                              isCorrectReveal
                                ? 'bg-emerald-400 text-slate-950'
                                : isWrongReveal
                                ? 'bg-rose-500 text-white'
                                : isSelected
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {String.fromCharCode(65 + dispIdx)}
                          </span>
                          {opt.text && <span className="flex-1 break-words">{opt.text}</span>}
                        </div>
                        {isCorrectReveal && (
                          <span className="px-2 py-0.5 rounded bg-emerald-400 text-slate-950 text-[10px] font-mono font-bold shrink-0">
                            {t('quiz.correct_answer')}
                          </span>
                        )}
                        {isWrongReveal && (
                          <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-mono font-bold shrink-0">
                            {t('quiz.incorrect_badge')}
                          </span>
                        )}
                      </div>
                      <QuizMediaBlock imageUrl={opt.image_url} audioUrl={opt.audio_url} videoUrl={opt.video_url} compact large={Boolean(opt.image_large)} scale={opt.image_scale} />
                    </button>
                  )
                })}
              </div>

              {soloSubmitError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
                  {soloSubmitError}
                </div>
              )}

              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={soloQIndex === 0 || hasTimer}
                  onClick={() => setSoloQIndex((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-bold disabled:opacity-30 cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeft size={14} />
                  <span>{t('quiz.prev_question_btn')}</span>
                </button>

                <div className="flex items-center gap-2">
                  {session.show_answer_immediately && !isCurrentLocked && (
                    <button
                      type="button"
                      disabled={currentSelected === null}
                      onClick={() => setSoloLocked((prev) => ({ ...prev, [soloQIndex]: true }))}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-headline font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-40"
                    >
                      <LockKey size={15} weight="bold" />
                      <span>{t('quiz.lock_answer_btn')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={soloSubmitting || (Boolean(session.show_answer_immediately) && currentSelected !== null && !isCurrentLocked)}
                    onClick={handleSoloNext}
                    className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-headline font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                  >
                    <span>
                      {soloSubmitting
                        ? t('quiz.submitting')
                        : isLast
                        ? t('quiz.finish_quiz_btn')
                        : t('quiz.next_question_btn')}
                    </span>
                    <ArrowRight size={15} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="text-center text-[11px] font-mono text-slate-500 mt-4">
            {session.title}
          </div>
        </div>
      )
    }

    if (soloPhase === 'results' && soloResult) {
      const pct =
        soloResult.total_questions > 0
          ? Math.round((soloResult.correct_count / soloResult.total_questions) * 100)
          : 0

      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>{t('quiz.back_home')}</span>
            </Link>
            <LanguageSwitcherPill />
          </div>

          {/* Score Summary Header */}
          <div className="bg-[#0e1e2e] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-center mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 text-xs font-mono font-bold uppercase mb-3">
              {t('quiz.solo_score_title')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-headline font-black text-white mb-4">{session.title}</h1>
            <div className="inline-flex flex-col items-center bg-[#08121d] border border-slate-800 rounded-2xl px-8 py-5">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                {t('quiz.total_correct')}
              </span>
              <div className="text-4xl sm:text-5xl font-headline font-black text-cyan-400 font-mono">
                {soloResult.correct_count} / {soloResult.total_questions}
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold mt-1">{pct}%</span>
            </div>

            {session.allow_retake && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      localStorage.removeItem(`quiz_solo_result_${quizId}`)
                    }
                    setSoloAnswers({})
                    setSoloLocked({})
                    setSoloOptionOrder(buildSoloOptionOrder(standardQuestions, Boolean(session.randomize_options)))
                    setSoloResult(null)
                    setSoloQIndex(0)
                    setSoloPhase('intro')
                  }}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-headline font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                >
                  <ArrowCounterClockwise size={15} weight="bold" />
                  <span>{t('quiz.try_again')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Detailed Per-Question Breakdown */}
          <div className="space-y-4">
            {soloResult.results.map((item, idx) => (
              <div
                key={item.id || idx}
                className={`bg-[#0e1e2e] border rounded-2xl p-5 shadow-lg ${
                  item.is_correct ? 'border-emerald-500/40' : 'border-rose-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 font-mono text-xs font-bold">
                      {t('quiz.question_label')} {idx + 1}
                    </span>
                    {item.is_correct ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold">
                        <CheckCircle size={14} weight="fill" /> {t('quiz.correct_badge')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/40 text-xs font-mono font-bold">
                        <XCircle size={14} weight="fill" /> {t('quiz.incorrect_badge')}
                      </span>
                    )}
                  </div>
                  {item.selected_option === null && (
                    <span className="text-[11px] font-mono text-amber-400">{t('quiz.not_answered')}</span>
                  )}
                </div>

                {item.question && (
                  <h3 className="text-base sm:text-lg font-headline font-bold text-white mb-3">{item.question}</h3>
                )}

                <QuizMediaBlock imageUrl={item.image_url} audioUrl={item.audio_url} videoUrl={item.video_url} large={Boolean(item.image_large)} scale={item.image_scale} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.options.map((rawOpt, optIdx) => {
                    const opt = normalizeClientOption(rawOpt)
                    const isCorrectOpt = optIdx === item.correct_answer
                    const isUserOpt = optIdx === item.selected_option

                    let cardStyle = 'bg-[#08121d] border-slate-800 text-slate-300'
                    if (isCorrectOpt) {
                      cardStyle = 'bg-emerald-950/50 border-emerald-500 text-emerald-100 ring-1 ring-emerald-500/40'
                    } else if (isUserOpt && !isCorrectOpt) {
                      cardStyle = 'bg-rose-950/50 border-rose-500 text-rose-100 ring-1 ring-rose-500/40'
                    }

                    return (
                      <div key={optIdx} className={`p-3 rounded-xl border flex flex-col gap-2 text-xs ${cardStyle}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-slate-800/80 flex items-center justify-center font-mono font-bold shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            {opt.text && <span className="font-medium break-words">{opt.text}</span>}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isUserOpt && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-900/90 text-[10px] font-mono font-bold border border-slate-700">
                                {t('quiz.your_choice')}
                              </span>
                            )}
                            {isCorrectOpt && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-mono font-bold">
                                {t('quiz.correct_answer')}
                              </span>
                            )}
                          </div>
                        </div>
                        <QuizMediaBlock imageUrl={opt.image_url} audioUrl={opt.audio_url} videoUrl={opt.video_url} compact large={Boolean(opt.image_large)} scale={opt.image_scale} />
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }
  }

  // =========================================================================
  // LIVE QUIZ MODE
  // =========================================================================
  const isQuizEnded =
    session.state === 'finished' ||
    session.state === 'winners' ||
    (session.state === 'started' &&
      (syncedTiming.finishedByClock || session.phaseData?.state === 'finished'))

  // 4. Registration / Entry Screen
  if (!playerId && !isQuizEnded) {
    if (session.state !== 'waiting') {
      return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="mb-6">
            <LanguageSwitcherPill />
          </div>
          <div className="w-16 h-16 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center mb-4">
            <WarningCircle size={36} />
          </div>
          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <span className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-mono uppercase bg-amber-950 text-amber-300 border border-amber-800">
            {t('quiz.late_title')}
          </span>
          <p className="text-sm text-slate-300 mt-4 leading-relaxed">{t('quiz.late_desc')}</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{t('quiz.back_home')}</span>
          </Link>
        </div>
      )
    }

    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md mb-4 flex justify-end">
          <LanguageSwitcherPill />
        </div>
        <div className="w-full max-w-md bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#08121d] border border-cyan-400/40 p-2 mb-3">
              <Image src={logo} alt="CSSC Logo" width={44} height={44} className="object-contain" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold block mb-1">
              {t('quiz.live_badge')}
            </span>
            <h1 className="text-2xl font-headline font-black text-white">{session.title}</h1>
            {session.description && (
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{session.description}</p>
            )}
          </div>

          <div className="bg-[#08121d] border border-slate-800 rounded-2xl p-4 mb-6 space-y-2 text-xs font-mono text-slate-300">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Hourglass size={14} className="text-cyan-400" /> {t('quiz.starting_countdown')}:
              </span>
              <span className="font-bold text-white">{session.starting_time ?? 20}s</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Timer size={14} className="text-cyan-400" /> {t('quiz.sec_per_q')}:
              </span>
              <span className="font-bold text-white">{session.time_per_question}s</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock size={14} className="text-cyan-400" /> {t('quiz.questions_count')}:
              </span>
              <span className="font-bold text-white">{session.totalQuestions}</span>
            </div>
          </div>

          {registerError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
              <WarningCircle size={16} className="shrink-0 text-rose-400" />
              <span>{registerError}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-1.5">
                {t('quiz.enter_name_label')} *
              </label>
              <input
                type="text"
                required
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder={t('quiz.name_placeholder')}
                className="w-full bg-[#08121d] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-400 transition-colors font-sans"
              />
            </div>

            <button
              type="submit"
              disabled={registering || !playerName.trim()}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-headline font-extrabold text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {registering ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{t('quiz.joining')}</span>
                </>
              ) : (
                <>
                  <span>{t('quiz.join_btn')}</span>
                  <ArrowRight size={16} weight="bold" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 5. Lobby Screen
  if (session.state === 'waiting') {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="mb-4">
          <LanguageSwitcherPill />
        </div>
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 shadow-2xl relative">
          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <p className="text-sm text-cyan-400 font-mono mt-1 font-bold">
            {t('quiz.welcome_player')}, {playerName}!
          </p>

          <div className="my-8 py-8 px-6 bg-[#08121d] border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 border-2 border-cyan-400/40 flex items-center justify-center text-cyan-400 animate-pulse mb-4">
              <Hourglass size={32} />
            </div>
            <h3 className="font-headline font-bold text-white text-base">{t('quiz.lobby_wait_msg')}</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">{t('quiz.keep_open_msg')}</p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
            <Users size={16} className="text-cyan-400" />
            <span>
              {session.registeredCount} {t('quiz.participants_waiting')}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // 5.5 Live Quiz Starting Countdown Screen
  if (session.state === 'started' && syncedTiming.phase === 'starting') {
    const startRemainingSec = Math.max(0, Math.ceil(syncedTiming.timeRemainingMs / 1000))
    const startTotalMs = Math.max(1, syncedTiming.timeTotalMs || (session.starting_time ?? 20) * 1000)
    const startProgressPct = Math.max(0, Math.min(100, (syncedTiming.timeRemainingMs / startTotalMs) * 100))

    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-cyan-500/40 rounded-3xl p-8 shadow-2xl relative">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
            {t('quiz.get_ready')}
          </div>

          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <p className="text-sm text-cyan-400 font-mono mt-1 font-bold">{playerName}</p>

          <div className="my-7 p-6 bg-[#08121d] border border-slate-800 rounded-2xl">
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 block mb-2">
              {t('quiz.starting_countdown')}
            </span>
            <div className="text-6xl font-headline font-black text-cyan-400 font-mono tabular-nums tracking-tight">
              {startRemainingSec}s
            </div>

            <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden mt-5">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-100 ease-linear"
                style={{ width: `${startProgressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
            <Users size={16} className="text-cyan-400" />
            <span>
              {session.registeredCount} {t('quiz.participants_waiting')}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // 6. Live Quiz Screen: Active Question
  if (session.state === 'started' && (syncedTiming.phase === 'question' || session.phaseData?.phase === 'question') && !syncedTiming.finishedByClock) {
    const q = session.currentQuestion
    const timeRemainingMs = syncedTiming.phase === 'question' ? syncedTiming.timeRemainingMs : (session.phaseData?.timeRemainingMs || 0)
    const timeRemainingSec = Math.max(0, Math.ceil(timeRemainingMs / 1000))
    const totalTimeMs = Math.max(1, (session.time_per_question || 20) * 1000)
    const progressPercent = Math.max(0, Math.min(100, (timeRemainingMs / totalTimeMs) * 100))

    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col max-w-3xl w-full mx-auto p-4 sm:p-6 justify-between">
        <div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
            <span className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider">
              <Lightning size={14} weight="fill" />
              {t('quiz.question_label')} {(syncedTiming.phase === 'question' ? syncedTiming.questionIndex : (session.phaseData?.questionIndex ?? 0)) + 1} {t('quiz.of_label')} {session.totalQuestions}
            </span>
            <span className="text-white font-bold">{playerName}</span>
          </div>

          <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden mb-6 relative">
            <div
              className={`h-full transition-all duration-100 ease-linear ${
                timeRemainingSec <= 5 ? 'bg-rose-500 animate-pulse' : 'bg-gradient-to-r from-cyan-500 to-cyan-400'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 mb-6">
            <div
              className={`flex items-center gap-2 px-4 py-1.5 rounded-2xl border font-mono font-black text-lg ${
                timeRemainingSec <= 5
                  ? 'bg-rose-950/80 border-rose-700 text-rose-300 animate-bounce'
                  : 'bg-[#0e1e2e] border-slate-700 text-cyan-300'
              }`}
            >
              <Timer size={20} />
              <span>{timeRemainingSec}s</span>
            </div>
          </div>
        </div>

        <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto">
          {q ? (
            <>
              {q.question && (
                <h2 className="text-xl sm:text-2xl font-headline font-bold text-white leading-snug mb-6 text-center sm:text-start">
                  {q.question}
                </h2>
              )}

              <QuizMediaBlock imageUrl={q.image_url} audioUrl={q.audio_url} videoUrl={q.video_url} large={Boolean(q.image_large)} scale={q.image_scale} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {q.options.map((rawOpt, i) => {
                  const opt = normalizeClientOption(rawOpt)
                  const isSelected = selectedOption === i
                  const isLocked = lockedOption === i
                  const isOptionDisabled = lockedOption !== null

                  return (
                    <button
                      key={i}
                      disabled={isOptionDisabled}
                      onClick={() => setSelectedOption(i)}
                      className={`p-4 rounded-2xl border text-start transition-all flex flex-col gap-2 text-sm font-medium ${
                        isLocked
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400 shadow-lg'
                          : isSelected
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-100 ring-1 ring-cyan-400'
                          : 'bg-[#08121d] border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-800/40'
                      } ${isOptionDisabled && !isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center justify-between gap-3 w-full">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                              isSelected || isLocked ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {String.fromCharCode(65 + i)}
                          </span>
                          {opt.text && <span className="break-words">{opt.text}</span>}
                        </div>
                        {isLocked && <LockKey size={18} weight="fill" className="text-cyan-400 shrink-0" />}
                      </div>
                      <QuizMediaBlock imageUrl={opt.image_url} audioUrl={opt.audio_url} videoUrl={opt.video_url} compact large={Boolean(opt.image_large)} scale={opt.image_scale} />
                    </button>
                  )
                })}
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-400">
                  {lockedOption !== null ? (
                    <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                      <CheckCircle size={16} weight="fill" /> {t('quiz.answer_locked')} {t('quiz.next_soon')}
                    </span>
                  ) : (
                    <span>{t('quiz.keep_open_msg')}</span>
                  )}
                </span>

                {lockedOption === null ? (
                  <button
                    onClick={() => handleLockAnswer()}
                    disabled={selectedOption === null || locking}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-headline font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <LockKey size={16} weight="bold" />
                    <span>{locking ? '...' : t('quiz.answer_locked')}</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 font-bold px-3 py-1.5 bg-cyan-950/40 border border-cyan-800 rounded-xl">
                    <CheckCircle size={14} weight="fill" />
                    <span>{t('quiz.answer_locked')}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-slate-400">{t('quiz.loading')}</div>
          )}
        </div>

        <div className="text-center text-[11px] font-mono text-slate-500 mt-4">{session.title}</div>
      </div>
    )
  }

  // 7. Live Quiz Screen: Break Between Questions
  if (session.state === 'started' && (syncedTiming.phase === 'between' || session.phaseData?.phase === 'between') && !syncedTiming.finishedByClock) {
    const breakRemainingMs = syncedTiming.phase === 'between' ? syncedTiming.timeRemainingMs : (session.phaseData?.timeRemainingMs || 0)
    const breakRemainingSec = Math.max(0, Math.ceil(breakRemainingMs / 1000))
    const breakQIndex = syncedTiming.phase === 'between' ? syncedTiming.questionIndex : (session.phaseData?.questionIndex ?? 0)
    const nextQNum = breakQIndex + 2

    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-md mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 mx-auto mb-4 animate-spin">
            <Clock size={28} />
          </div>

          <h3 className="text-xl font-headline font-bold text-white">{t('quiz.time_up')}</h3>
          <p className="text-xs text-slate-400 mt-1">
            {lockedOption !== null ? t('quiz.answer_locked') : t('quiz.not_answered')}
          </p>

          <div className="my-6 p-6 bg-[#08121d] border border-slate-800 rounded-2xl">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
              {t('quiz.next_question_in')}
            </span>
            <div className="text-4xl font-headline font-black text-cyan-400 font-mono">{breakRemainingSec}s</div>
            <p className="text-xs text-slate-500 mt-2 font-mono">
              {t('quiz.question_label')} {nextQNum} {t('quiz.of_label')} {session.totalQuestions}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // 8. Quiz Finished / Waiting for Winners
  if (!session.winners_revealed) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="mb-4">
          <LanguageSwitcherPill />
        </div>
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 sm:p-10 shadow-2xl relative">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/10">
            <CheckCircle size={48} weight="fill" className="text-emerald-400 animate-pulse" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-headline font-black text-white">{t('quiz.completed_title')}</h2>
          {playerId && playerName && (
            <p className="text-sm font-mono text-cyan-400 mt-1 font-bold">{playerName}</p>
          )}
          <div className="my-6 p-6 bg-[#08121d] border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs text-slate-300 max-w-xs leading-relaxed">{t('quiz.completed_wait_msg')}</p>
          </div>
        </div>
      </div>
    )
  }

  // 9. Winners Revealed / Final Leaderboard Screen
  const participants = session.participants || []
  const topThree = participants.slice(0, 3)

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex justify-end mb-2">
          <LanguageSwitcherPill />
        </div>
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-400 text-xs font-mono font-bold uppercase mb-2">
            <Trophy size={14} weight="fill" />
            {t('quiz.final_results_title')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-headline font-black text-white">{session.title}</h1>
        </div>

        {topThree.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-md mx-auto mb-8 items-end pt-4">
            {topThree[1] ? (
              <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-2xl p-3 sm:p-4 text-center order-1 h-36 sm:h-40 flex flex-col justify-between">
                <div>
                  <span className="text-xl sm:text-2xl block mb-1">🥈</span>
                  <div className="font-headline font-bold text-xs sm:text-sm text-white truncate">{topThree[1].name}</div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-slate-300 font-mono">
                    {topThree[1].score.toFixed(2)} {t('quiz.pts_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">#2</div>
                </div>
              </div>
            ) : <div className="order-1" />}

            {topThree[0] && (
              <div className="bg-gradient-to-b from-amber-950/60 to-[#0e1e2e] border-2 border-amber-500/60 rounded-2xl p-4 sm:p-5 text-center order-2 h-44 sm:h-48 flex flex-col justify-between shadow-xl ring-2 ring-amber-500/20">
                <div>
                  <span className="text-3xl sm:text-4xl block mb-1">👑</span>
                  <div className="font-headline font-black text-sm sm:text-base text-amber-300 truncate">{topThree[0].name}</div>
                </div>
                <div>
                  <div className="text-sm sm:text-base font-black text-amber-400 font-mono">
                    {topThree[0].score.toFixed(2)} {t('quiz.pts_label')}
                  </div>
                  <div className="text-[10px] text-amber-300 font-mono font-bold uppercase">#1 🥇</div>
                </div>
              </div>
            )}

            {topThree[2] ? (
              <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-2xl p-3 sm:p-4 text-center order-3 h-32 sm:h-36 flex flex-col justify-between">
                <div>
                  <span className="text-xl sm:text-2xl block mb-1">🥉</span>
                  <div className="font-headline font-bold text-xs sm:text-sm text-white truncate">{topThree[2].name}</div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-amber-600 font-mono">
                    {topThree[2].score.toFixed(2)} {t('quiz.pts_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">#3</div>
                </div>
              </div>
            ) : <div className="order-3" />}
          </div>
        )}

        <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-3xl overflow-hidden shadow-2xl mb-8">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-headline font-bold text-white text-sm flex items-center gap-2">
              <Medal size={18} className="text-cyan-400" />
              {t('quiz.final_results_title')}
            </h3>
            <span className="text-xs font-mono text-slate-400">{participants.length}</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {participants.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-slate-500">{t('quiz.no_participants')}</div>
            ) : (
              participants.map((p, idx) => {
                const isCurrentUser =
                  Boolean(playerId) &&
                  (p.id === playerId || (Boolean(playerName) && p.name === playerName))

                return (
                  <div
                    key={p.id}
                    className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 text-xs font-mono transition-colors ${
                      isCurrentUser ? 'bg-cyan-500/10 border-l-4 border-cyan-400' : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold font-mono text-xs shrink-0 ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-950'
                            : idx === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        #{p.rank || idx + 1}
                      </span>
                      <div className="truncate">
                        <div className="font-bold text-white flex items-center gap-2 truncate">
                          <span>{p.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {p.correct_count} {t('quiz.correct_label')} · {p.total_time_seconds.toFixed(2)}s
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-cyan-400 font-mono">{p.score.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-500 font-mono ms-1">{t('quiz.pts_label')}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      <div className="text-center pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>{t('quiz.back_home')}</span>
        </Link>
      </div>
    </div>
  )
}
