'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import {
  Lightning,
  Timer,
  Clock,
  Trophy,
  CheckCircle,
  WarningCircle,
  LockKey,
  Users,
  ArrowRight,
  ArrowLeft,
  Sparkle,
  Hourglass,
  Medal,
} from '@phosphor-icons/react'

interface CurrentQuestion {
  id: string
  question: string
  options: string[]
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
  currentQuestion?: CurrentQuestion | null
  winners_revealed?: boolean
  participants?: Participant[] | null
}

export default function LiveQuizPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = String(params.id)

  const [loadingInitial, setLoadingInitial] = useState(true)
  const [session, setSession] = useState<SessionData | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  // Player identity
  const [playerName, setPlayerName] = useState('')
  const [playerId, setPlayerId] = useState<string | null>(null)
  const [registering, setRegistering] = useState(false)
  const [registerError, setRegisterError] = useState('')

  // Local answer selection & lock state
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [lockedOption, setLockedOption] = useState<number | null>(null)
  const [locking, setLocking] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number | null>(null)

  // Track answer start time & server clock synchronization
  const questionStartTimeRef = useRef<number>(Date.now())
  const hasAutoLockedRef = useRef<boolean>(false)
  const serverOffsetMsRef = useRef<number>(0)
  const hasSyncedClockRef = useRef<boolean>(false)
  const lastTransitionKeyRef = useRef<string>('')
  const [nowSyncedMs, setNowSyncedMs] = useState<number>(Date.now())

  // Load player from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedId = localStorage.getItem(`quiz_player_id_${quizId}`)
      const storedName = localStorage.getItem(`quiz_player_name_${quizId}`)
      if (storedId) setPlayerId(storedId)
      if (storedName) setPlayerName(storedName)
    }
  }, [quizId])

  // Polling quiz session (with server clock offset calibration)
  const fetchSession = async () => {
    try {
      const reqStart = Date.now()
      const res = await fetch(`/api/quizzes/${quizId}/session`, { cache: 'no-store' })
      const reqEnd = Date.now()
      if (!res.ok) {
        if (res.status === 404) {
          setErrorMsg('Quiz not found.')
        } else {
          setErrorMsg('Failed to load quiz session.')
        }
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
      // transient network error, keep polling
    } finally {
      setLoadingInitial(false)
    }
  }

  // Adaptive polling: 500ms while waiting/starting for ultra-tight lobby->start->Q1 sync, 1000ms otherwise
  useEffect(() => {
    fetchSession()
    const pollIntervalMs =
      session?.state === 'waiting' || session?.phaseData?.phase === 'starting' ? 500 : 1000
    const timer = setInterval(fetchSession, pollIntervalMs)
    return () => clearInterval(timer)
  }, [quizId, session?.state, session?.phaseData?.phase])

  // High-resolution 100ms synchronized clock ticker when quiz is started
  useEffect(() => {
    if (session?.state !== 'started') return
    setNowSyncedMs(Date.now() + serverOffsetMsRef.current)
    const ticker = setInterval(() => {
      setNowSyncedMs(Date.now() + serverOffsetMsRef.current)
    }, 100)
    return () => clearInterval(ticker)
  }, [session?.state])

  // Derive synced client phase & remaining ms between server polls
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
    const breakMs = Math.max(2, session.time_between_questions ?? 5) * 1000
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

  // Immediately fetch /session when our synced client clock crosses a phase boundary
  useEffect(() => {
    if (!session || session.state !== 'started') return
    const serverKey = `${session.phaseData?.state}:${session.phaseData?.phase}:${session.phaseData?.questionIndex}`
    const expectedState = syncedTiming.finishedByClock ? 'finished' : 'started'
    const expectedKey = `${expectedState}:${syncedTiming.phase}:${syncedTiming.questionIndex}`

    if (serverKey !== expectedKey && lastTransitionKeyRef.current !== expectedKey) {
      lastTransitionKeyRef.current = expectedKey
      fetchSession()
    }
  }, [
    session?.state,
    session?.phaseData?.state,
    session?.phaseData?.phase,
    session?.phaseData?.questionIndex,
    syncedTiming.phase,
    syncedTiming.questionIndex,
    syncedTiming.finishedByClock,
  ])

  // Reset local round state cleanly on question transitions or lobby reset
  useEffect(() => {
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
  }, [session?.state, session?.phaseData?.phase, session?.phaseData?.questionIndex, currentQuestionIndex])

  // Handle player registration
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

  // Lock answer handler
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
      // optimistic lock so user feels responsive
      setLockedOption(optToLock)
    } finally {
      setLocking(false)
    }
  }

  // Auto-lock when remaining time runs out in question phase
  useEffect(() => {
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
  }, [syncedTiming.phase, syncedTiming.timeRemainingMs, selectedOption, lockedOption])

  // --- RENDER STATES ---

  // 1. Initial Loading
  if (loadingInitial) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-xl font-headline font-bold text-white">Connecting to CSSC Quiz...</h2>
        <p className="text-xs font-mono text-cyan-400 mt-1">Synchronizing live competition session</p>
      </div>
    )
  }

  // 2. Error / Quiz not found
  if (errorMsg || !session) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-400 flex items-center justify-center mb-4">
          <WarningCircle size={36} />
        </div>
        <h2 className="text-2xl font-headline font-black text-white">{errorMsg || 'Quiz Unavailable'}</h2>
        <p className="text-sm text-slate-400 mt-2">The requested quiz does not exist or has been removed.</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
      </div>
    )
  }

  // 3. Quiz is Closed
  if (session.state === 'closed') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 text-slate-400 flex items-center justify-center mb-4">
          <LockKey size={36} />
        </div>
        <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
        <span className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-mono uppercase bg-rose-950 text-rose-300 border border-rose-800">
          Quiz Closed
        </span>
        <p className="text-sm text-slate-400 mt-4 leading-relaxed">
          This quiz is currently closed by the administrator. Please stay tuned to our social media for future challenge announcements.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Club Website</span>
        </Link>
      </div>
    )
  }

  // Determine whether the quiz has ended (finished, winners revealed, or all question time elapsed)
  const isQuizEnded =
    session.state === 'finished' ||
    session.state === 'winners' ||
    (session.state === 'started' &&
      (syncedTiming.finishedByClock || session.phaseData?.state === 'finished'))

  // 4. Registration / Entry Screen (player not registered yet & quiz has not ended)
  if (!playerId && !isQuizEnded) {
    // If quiz is currently in progress, late joiners cannot participate
    if (session.state !== 'waiting') {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center mb-4">
            <WarningCircle size={36} />
          </div>
          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <span className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-mono uppercase bg-amber-950 text-amber-300 border border-amber-800">
            Quiz In Progress
          </span>
          <p className="text-sm text-slate-300 mt-4 leading-relaxed">
            The quiz has already started and is currently in progress. Late arrivals cannot join mid-session, but you can keep this page open to view the official results once the quiz ends.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Return to CSSC Portal</span>
          </Link>
        </div>
      )
    }

    // Normal Registration Screen (when state === 'waiting')
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#08121d] border border-cyan-400/40 p-2 mb-3">
              <Image src={logo} alt="CSSC Logo" width={44} height={44} className="object-contain" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold block mb-1">
              Live Competition
            </span>
            <h1 className="text-2xl font-headline font-black text-white">{session.title}</h1>
            {session.description && (
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{session.description}</p>
            )}
          </div>

          {/* Quick Rules */}
          <div className="bg-[#08121d] border border-slate-800 rounded-2xl p-4 mb-6 space-y-2 text-xs font-mono text-slate-300">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Hourglass size={14} className="text-cyan-400" /> Starting countdown:
              </span>
              <span className="font-bold text-white">{session.starting_time ?? 20}s</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Timer size={14} className="text-cyan-400" /> Time per question:
              </span>
              <span className="font-bold text-white">{session.time_per_question}s</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock size={14} className="text-cyan-400" /> Break between questions:
              </span>
              <span className="font-bold text-white">{session.time_between_questions}s</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Lightning size={14} className="text-amber-400" /> Scoring formula:
              </span>
              <span className="font-bold text-cyan-400">Correct + Speed bonus</span>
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
                Your Full Name / Nickname *
              </label>
              <input
                type="text"
                required
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name to compete"
                className="w-full bg-[#08121d] border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-400 transition-colors font-sans"
              />
            </div>

            <button
              type="submit"
              disabled={registering || !playerName.trim()}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-headline font-extrabold text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {registering ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Joining Lobby...</span>
                </>
              ) : (
                <>
                  <span>Join Quiz Lobby</span>
                  <ArrowRight size={16} weight="bold" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 5. Lobby Screen (registered, waiting for admin to click Start)
  if (session.state === 'waiting') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 shadow-2xl relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-400 text-xs font-mono font-bold mb-4">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping inline-block" />
            LOBBY OPEN
          </div>

          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <p className="text-sm text-cyan-400 font-mono mt-1 font-bold">Welcome, {playerName}!</p>
          <p className="text-xs text-slate-400 mt-2">You are officially in the competition queue.</p>

          <div className="my-8 py-8 px-6 bg-[#08121d] border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 border-2 border-cyan-400/40 flex items-center justify-center text-cyan-400 animate-pulse mb-4">
              <Hourglass size={32} />
            </div>
            <h3 className="font-headline font-bold text-white text-base">Waiting for host to start the quiz...</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              All participants will start question 1 simultaneously. Keep this tab open.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
            <Users size={16} className="text-cyan-400" />
            <span>{session.registeredCount} player{session.registeredCount === 1 ? '' : 's'} registered in the lobby</span>
          </div>
        </div>
      </div>
    )
  }

  // 5.5 Live Quiz Starting Countdown Screen (Admin clicked Start -> synchronized countdown before Q1)
  if (session.state === 'started' && syncedTiming.phase === 'starting') {
    const startRemainingSec = Math.max(0, Math.ceil(syncedTiming.timeRemainingMs / 1000))
    const startTotalMs = Math.max(1, syncedTiming.timeTotalMs || (session.starting_time ?? 20) * 1000)
    const startProgressPct = Math.max(0, Math.min(100, (syncedTiming.timeRemainingMs / startTotalMs) * 100))

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-cyan-500/40 rounded-3xl p-8 shadow-2xl relative">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
            GET READY · SYNCHRONIZED START
          </div>

          <h2 className="text-2xl font-headline font-black text-white">{session.title}</h2>
          <p className="text-sm text-cyan-400 font-mono mt-1 font-bold">{playerName}</p>

          <div className="my-7 p-6 bg-[#08121d] border border-slate-800 rounded-2xl">
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 block mb-2">
              Quiz Starting In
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

            <p className="text-xs text-slate-400 mt-4 font-mono">
              Question 1 of {session.totalQuestions} begins automatically for all players when the timer hits 0.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
            <Users size={16} className="text-cyan-400" />
            <span>{session.registeredCount} player{session.registeredCount === 1 ? '' : 's'} synchronized in session</span>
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
      <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto p-4 sm:p-6 justify-between">
        {/* Top bar: Question indicator & Live Countdown */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
            <span className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider">
              <Lightning size={14} weight="fill" />
              Question {(syncedTiming.phase === 'question' ? syncedTiming.questionIndex : (session.phaseData?.questionIndex ?? 0)) + 1} of {session.totalQuestions}
            </span>
            <span className="text-white font-bold">{playerName}</span>
          </div>

          {/* Timer bar */}
          <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden mb-6 relative">
            <div
              className={`h-full transition-all duration-100 ease-linear ${
                timeRemainingSec <= 5 ? 'bg-rose-500 animate-pulse' : 'bg-gradient-to-r from-cyan-500 to-cyan-400'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Time Remaining Counter */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-2xl border font-mono font-black text-lg ${
              timeRemainingSec <= 5
                ? 'bg-rose-950/80 border-rose-700 text-rose-300 animate-bounce'
                : 'bg-[#0e1e2e] border-slate-700 text-cyan-300'
            }`}>
              <Timer size={20} />
              <span>{timeRemainingSec}s</span>
            </div>
          </div>
        </div>

        {/* Question & Options Card */}
        <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto">
          {q ? (
            <>
              <h2 className="text-xl sm:text-2xl font-headline font-bold text-white leading-snug mb-8 text-center sm:text-left">
                {q.question}
              </h2>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {q.options.map((opt, i) => {
                  const isSelected = selectedOption === i
                  const isLocked = lockedOption === i
                  const isOptionDisabled = lockedOption !== null

                  return (
                    <button
                      key={i}
                      disabled={isOptionDisabled}
                      onClick={() => setSelectedOption(i)}
                      className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 text-sm font-medium ${
                        isLocked
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400 shadow-lg'
                          : isSelected
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-100 ring-1 ring-cyan-400'
                          : 'bg-[#08121d] border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-800/40'
                      } ${isOptionDisabled && !isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                          isSelected || isLocked ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isLocked && <LockKey size={18} weight="fill" className="text-cyan-400 shrink-0" />}
                    </button>
                  )
                })}
              </div>

              {/* Action: Lock Answer Button */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-400">
                  {lockedOption !== null ? (
                    <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                      <CheckCircle size={16} weight="fill" /> Answer locked! Waiting for timer...
                    </span>
                  ) : (
                    <span>Select an answer and click Lock before time expires.</span>
                  )}
                </span>

                {lockedOption === null ? (
                  <button
                    onClick={() => handleLockAnswer()}
                    disabled={selectedOption === null || locking}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-headline font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <LockKey size={16} weight="bold" />
                    <span>{locking ? 'Locking...' : 'Lock Answer'}</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 font-bold px-3 py-1.5 bg-cyan-950/40 border border-cyan-800 rounded-xl">
                    <CheckCircle size={14} weight="fill" />
                    <span>Selection Locked</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-slate-400">Loading question...</div>
          )}
        </div>

        <div className="text-center text-[11px] font-mono text-slate-500 mt-4">
          CSSC Live Synchronized Quiz · Faster answers earn speed bonuses
        </div>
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
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-md mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 mx-auto mb-4 animate-spin">
            <Clock size={28} />
          </div>

          <h3 className="text-xl font-headline font-bold text-white">Time's Up for Question {breakQIndex + 1}!</h3>
          <p className="text-xs text-slate-400 mt-1">
            {lockedOption !== null ? 'Your selection was locked in.' : 'No answer was submitted for this question.'}
          </p>

          <div className="my-6 p-6 bg-[#08121d] border border-slate-800 rounded-2xl">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
              Next Question Starts In
            </span>
            <div className="text-4xl font-headline font-black text-cyan-400 font-mono">
              {breakRemainingSec}s
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono">Preparing Question {nextQNum} of {session.totalQuestions}...</p>
          </div>

          <div className="text-xs font-mono text-slate-400">
            Get ready to answer and lock your choice quickly!
          </div>
        </div>
      </div>
    )
  }

  // 8. Quiz Finished / Time Elapsed: User Waiting for Admin to Reveal Winners
  // Covers:
  //   a) state === 'finished' (admin explicitly finished)
  //   b) state === 'started' but all time has elapsed (phaseData.state === 'finished')
  //   c) state === 'winners' but winners_revealed is somehow false (safety net)
  // All these cases must show the thank-you / waiting screen until winners_revealed is true.
  if (!session.winners_revealed) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 sm:p-10 shadow-2xl relative">
          {/* Green check mark */}
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/10">
            <CheckCircle size={48} weight="fill" className="text-emerald-400 animate-pulse" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-headline font-black text-white">
            {playerId ? 'Thanks for participating in the quiz.' : 'Quiz Session Concluded'}
          </h2>
          {playerId && playerName && (
            <p className="text-sm font-mono text-cyan-400 mt-1 font-bold">{playerName}</p>
          )}
          <div className="my-6 p-6 bg-[#08121d] border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-3" />
            <h4 className="font-headline font-bold text-white text-base">
              Waiting for the host to reveal the rankings.
            </h4>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs">
              The host is reviewing the scores. The official rankings will appear on your screen automatically once revealed!
            </p>
          </div>

        </div>
      </div>
    )
  }

  // 9. Winners Revealed / Final Leaderboard Screen
  // Only shown when winners_revealed === true (state === 'winners')
  // Guard: if somehow we reach here without winners_revealed, show waiting screen
  if (!session.winners_revealed) {
    // Safety fallback — should not happen, but prevents leaderboard showing prematurely
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-lg mx-auto">
        <div className="w-full bg-[#0e1e2e] border border-slate-700/80 rounded-3xl p-8 sm:p-10 shadow-2xl relative">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/10">
            <CheckCircle size={48} weight="fill" className="text-emerald-400 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-headline font-black text-white">
            Thank you for participating in the quiz!
          </h2>
          <p className="text-sm font-mono text-cyan-400 mt-1 font-bold">{playerName}</p>
          <div className="my-6 p-6 bg-[#08121d] border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-3" />
            <h4 className="font-headline font-bold text-white text-base">Waiting for the host to reveal the ranking</h4>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs">The host is reviewing the scores. Rankings will appear automatically once revealed!</p>
          </div>
        </div>
      </div>
    )
  }

  const participants = session.participants || []
  const topThree = participants.slice(0, 3)

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-400 text-xs font-mono font-bold uppercase mb-2">
            <Trophy size={14} weight="fill" />
            OFFICIAL RESULTS REVEALED
          </div>
          <h1 className="text-2xl sm:text-3xl font-headline font-black text-white">{session.title}</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Final Rankings & Score Leaderboard</p>
        </div>

        {/* Podium for Top 3 */}
        {topThree.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-md mx-auto mb-8 items-end pt-4">
            {/* 2nd Place */}
            {topThree[1] ? (
              <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-2xl p-3 sm:p-4 text-center order-1 h-36 sm:h-40 flex flex-col justify-between">
                <div>
                  <span className="text-xl sm:text-2xl block mb-1">🥈</span>
                  <div className="font-headline font-bold text-xs sm:text-sm text-white truncate">{topThree[1].name}</div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-slate-300 font-mono">{topThree[1].score.toFixed(2)} pts</div>
                  <div className="text-[10px] text-slate-500 font-mono">2nd Place</div>
                </div>
              </div>
            ) : <div className="order-1" />}

            {/* 1st Place */}
            {topThree[0] && (
              <div className="bg-gradient-to-b from-amber-950/60 to-[#0e1e2e] border-2 border-amber-500/60 rounded-2xl p-4 sm:p-5 text-center order-2 h-44 sm:h-48 flex flex-col justify-between shadow-xl ring-2 ring-amber-500/20">
                <div>
                  <span className="text-3xl sm:text-4xl block mb-1">👑</span>
                  <div className="font-headline font-black text-sm sm:text-base text-amber-300 truncate">{topThree[0].name}</div>
                </div>
                <div>
                  <div className="text-sm sm:text-base font-black text-amber-400 font-mono">{topThree[0].score.toFixed(2)} pts</div>
                  <div className="text-[10px] text-amber-300 font-mono font-bold uppercase">WINNER 🥇</div>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] ? (
              <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-2xl p-3 sm:p-4 text-center order-3 h-32 sm:h-36 flex flex-col justify-between">
                <div>
                  <span className="text-xl sm:text-2xl block mb-1">🥉</span>
                  <div className="font-headline font-bold text-xs sm:text-sm text-white truncate">{topThree[2].name}</div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-amber-600 font-mono">{topThree[2].score.toFixed(2)} pts</div>
                  <div className="text-[10px] text-slate-500 font-mono">3rd Place</div>
                </div>
              </div>
            ) : <div className="order-3" />}
          </div>
        )}

        {/* Full Rankings Table */}
        <div className="bg-[#0e1e2e] border border-slate-700/80 rounded-3xl overflow-hidden shadow-2xl mb-8">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-headline font-bold text-white text-sm flex items-center gap-2">
              <Medal size={18} className="text-cyan-400" />
              Full Participant Rankings
            </h3>
            <span className="text-xs font-mono text-slate-400">{participants.length} Total Contenders</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {participants.map((p, idx) => {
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
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold font-mono text-xs shrink-0 ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-950'
                        : idx === 2
                        ? 'bg-amber-700 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      #{p.rank || idx + 1}
                    </span>
                    <div className="truncate">
                      <div className="font-bold text-white flex items-center gap-2 truncate">
                        <span>{p.name}</span>
                        {isCurrentUser && (
                          <span className="px-1.5 py-0.2 rounded-full bg-cyan-400 text-slate-950 text-[9px] font-black uppercase">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {p.correct_count} correct · {p.total_time_seconds.toFixed(2)}s total
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-black text-cyan-400 font-mono">{p.score.toFixed(2)}</span>
                    <span className="text-[10px] text-slate-500 font-mono ml-1">pts</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="text-center pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to CSSC Scientific Club Home</span>
        </Link>
      </div>
    </div>
  )
}
