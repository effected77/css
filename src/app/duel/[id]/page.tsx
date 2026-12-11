'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  Sword,
  Timer,
  Play,
  Pause,
  ArrowsLeftRight,
  Trophy,
  WarningCircle,
  LockKey,
  ArrowLeft,
  ClockCounterClockwise,
  Keyboard,
  Hourglass,
} from '@phosphor-icons/react'

interface DuelStateData {
  id: string
  question: string
  duration_seconds: number
  countdown_seconds?: number
  countdown_ends_at?: number | null
  player1_name: string
  player2_name: string
  player1_remaining_ms: number
  player2_remaining_ms: number
  active_player: 1 | 2
  state: 'lobby' | 'countdown' | 'running' | 'paused' | 'finished'
  turn_started_at: number | null
  winner: 1 | 2 | null
  loser: 1 | 2 | null
  is_admin?: boolean
  serverTimeMs?: number
  invalid_lobby?: boolean
  error?: string
}

function formatDuelTime(ms: number): string {
  const clamped = Math.max(0, ms)
  const totalTenths = Math.ceil(clamped / 100)
  const totalSeconds = Math.floor(totalTenths / 10)
  const tenths = totalTenths % 10
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  if (mins > 0) {
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`
  }
  return `${String(secs).padStart(2, '0')}.${tenths}s`
}

export default function CountdownDuelPage() {
  const params = useParams()
  const duelId = String(params.id)

  const [loading, setLoading] = useState(true)
  const [duel, setDuel] = useState<DuelStateData | null>(null)
  const [invalidLobby, setInvalidLobby] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Lobby player registration
  const [p1Input, setP1Input] = useState('')
  const [p2Input, setP2Input] = useState('')
  const [submittingAction, setSubmittingAction] = useState(false)

  // Accurate elapsed-time ticker anchors
  const [displayP1Ms, setDisplayP1Ms] = useState(0)
  const [displayP2Ms, setDisplayP2Ms] = useState(0)
  const [countdownRemSec, setCountdownRemSec] = useState(3)
  const syncAnchorRef = useRef<{
    fetchedAtMs: number
    p1Ms: number
    p2Ms: number
    activePlayer: 1 | 2
    state: DuelStateData['state']
    countdownEndsAt: number | null
  } | null>(null)
  const hasTriggeredExpireRef = useRef(false)
  const hasTriggeredCountdownEndRef = useRef(false)

  const getHostToken = () => {
    if (typeof window === 'undefined') return ''
    return sessionStorage.getItem(`duel_host_token_${duelId}`) || ''
  }

  const applyDuelSnapshot = useCallback((data: DuelStateData) => {
    setDuel(data)
    setDisplayP1Ms(Math.max(0, data.player1_remaining_ms))
    setDisplayP2Ms(Math.max(0, data.player2_remaining_ms))

    const serverOffset = typeof data.serverTimeMs === 'number' ? data.serverTimeMs - Date.now() : 0
    const localCountdownEnd =
      data.countdown_ends_at != null ? data.countdown_ends_at - serverOffset : null

    if (data.state === 'countdown' && localCountdownEnd != null) {
      setCountdownRemSec(Math.max(1, Math.ceil((localCountdownEnd - Date.now()) / 1000)))
    }

    syncAnchorRef.current = {
      fetchedAtMs: Date.now(),
      p1Ms: Math.max(0, data.player1_remaining_ms),
      p2Ms: Math.max(0, data.player2_remaining_ms),
      activePlayer: data.active_player,
      state: data.state,
      countdownEndsAt: localCountdownEnd,
    }
    if (data.state !== 'finished') {
      hasTriggeredExpireRef.current = false
    }
    if (data.state !== 'countdown') {
      hasTriggeredCountdownEndRef.current = false
    }
  }, [])

  const fetchDuel = useCallback(async () => {
    try {
      const token = getHostToken()
      const qs = token ? `?host_token=${encodeURIComponent(token)}` : ''
      const res = await fetch(`/api/duels/${duelId}${qs}`, { cache: 'no-store' })
      const data: DuelStateData = await res.json()

      if (res.status === 403 && data.invalid_lobby) {
        setInvalidLobby(true)
        setErrorMsg(data.error || 'Invalid Lobby – Game Already Started')
        return
      }
      if (!res.ok) {
        setErrorMsg(data.error || 'Duel not found.')
        return
      }
      setInvalidLobby(false)
      setErrorMsg('')
      applyDuelSnapshot(data)
    } catch {
      setErrorMsg('Failed to connect to duel server.')
    } finally {
      setLoading(false)
    }
  }, [duelId, applyDuelSnapshot])

  useEffect(() => {
    fetchDuel()
  }, [fetchDuel])

  const sendDuelAction = useCallback(
    async (action: 'start' | 'pass' | 'toggle_pause' | 'sync' | 'reset', extra?: Record<string, string>) => {
      if (submittingAction && action !== 'sync') return
      setSubmittingAction(true)
      try {
        const res = await fetch(`/api/duels/${duelId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action,
            host_token: getHostToken(),
            ...extra,
          }),
        })
        const data = await res.json()
        if (res.status === 403 && data.invalid_lobby) {
          setInvalidLobby(true)
          setErrorMsg(data.error || 'Invalid Lobby – Game Already Started')
          return
        }
        if (!res.ok) {
          setErrorMsg(data.error || 'Action failed')
          return
        }
        if (data.host_token && typeof window !== 'undefined') {
          sessionStorage.setItem(`duel_host_token_${duelId}`, data.host_token)
        }
        setErrorMsg('')
        applyDuelSnapshot(data)
      } catch {
        setErrorMsg('Connection error. Please try again.')
      } finally {
        setSubmittingAction(false)
      }
    },
    [duelId, submittingAction, applyDuelSnapshot]
  )

  // 3-second pre-start countdown loop
  useEffect(() => {
    if (!duel || duel.state !== 'countdown') return
    const timer = window.setInterval(() => {
      const anchor = syncAnchorRef.current
      if (!anchor || anchor.state !== 'countdown' || anchor.countdownEndsAt == null) return
      const remMs = anchor.countdownEndsAt - Date.now()
      if (remMs <= 0) {
        setCountdownRemSec(0)
        if (!hasTriggeredCountdownEndRef.current) {
          hasTriggeredCountdownEndRef.current = true
          void sendDuelAction('sync')
        }
      } else {
        setCountdownRemSec(Math.max(1, Math.ceil(remMs / 1000)))
      }
    }, 50)
    return () => window.clearInterval(timer)
  }, [duel?.state, sendDuelAction])

  // Accurate 50ms elapsed-time timer loop (no interval drift)
  useEffect(() => {
    if (!duel || duel.state !== 'running') return

    const timer = window.setInterval(() => {
      const anchor = syncAnchorRef.current
      if (!anchor || anchor.state !== 'running') return

      const elapsed = Math.max(0, Date.now() - anchor.fetchedAtMs)
      const nextP1 = anchor.activePlayer === 1 ? Math.max(0, anchor.p1Ms - elapsed) : anchor.p1Ms
      const nextP2 = anchor.activePlayer === 2 ? Math.max(0, anchor.p2Ms - elapsed) : anchor.p2Ms

      setDisplayP1Ms(nextP1)
      setDisplayP2Ms(nextP2)

      const activeRem = anchor.activePlayer === 1 ? nextP1 : nextP2
      if (activeRem <= 0 && !hasTriggeredExpireRef.current) {
        hasTriggeredExpireRef.current = true
        void sendDuelAction('sync')
      }
    }, 50)

    return () => window.clearInterval(timer)
  }, [duel?.state, duel?.active_player, sendDuelAction])

  // Keyboard shortcuts: Space = Pass, Enter = Pause/Resume
  useEffect(() => {
    if (!duel || (duel.state !== 'running' && duel.state !== 'paused')) return

    const onKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null
      const tag = activeEl?.tagName?.toUpperCase()
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) {
        return
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        if (duel.state === 'running') {
          void sendDuelAction('pass')
        }
      } else if (e.key === 'Enter') {
        e.preventDefault()
        void sendDuelAction('toggle_pause')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [duel?.state, sendDuelAction])

  const handleStartDuel = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!p1Input.trim() || !p2Input.trim()) return
    await sendDuelAction('start', {
      player1_name: p1Input.trim(),
      player2_name: p2Input.trim(),
    })
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-base flex flex-col items-center justify-center p-6">
        <div className="w-10 h-10 border-3 border-accent-dark border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-mono text-sm text-ink-body">Loading Countdown Duel...</p>
      </div>
    )
  }

  if (invalidLobby) {
    return (
      <div className="min-h-[70vh] bg-base flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white border border-divider rounded-3xl p-8 sm:p-10 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <LockKey size={34} weight="duotone" />
          </div>
          <h1 className="text-2xl font-headline font-bold text-ink-heading">
            Invalid Lobby – Game Already Started
          </h1>
          <p className="text-sm text-ink-body mt-3 leading-relaxed">
            This duel lobby is already active or has concluded on the host device. Only one active match is allowed per lobby.
          </p>
          <Link
            href="/"
            className="mt-6 btn-primary-action inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono uppercase font-bold"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    )
  }

  if (!duel) {
    return (
      <div className="min-h-[70vh] bg-base flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white border border-divider rounded-3xl p-8 sm:p-10 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <WarningCircle size={36} />
          </div>
          <h1 className="text-2xl font-headline font-bold text-ink-heading">Duel Not Found</h1>
          <p className="text-sm text-ink-body mt-2">{errorMsg || 'This duel lobby does not exist.'}</p>
          <Link
            href="/"
            className="mt-6 btn-primary-action inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono uppercase font-bold"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    )
  }

  // 1. LOBBY: Player Registration on Single Device
  if (duel.state === 'lobby') {
    const canStart = Boolean(p1Input.trim() && p2Input.trim()) && !submittingAction
    return (
      <div className="min-h-[75vh] bg-base flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-2xl bg-white border border-divider rounded-3xl p-6 sm:p-10 shadow-sm">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-accent-dark text-xs font-mono font-bold uppercase tracking-wider mb-3">
              <Sword size={15} weight="fill" />
              Countdown Duel Lobby
            </span>
            <h1 className="text-2xl sm:text-3xl font-headline font-bold text-ink-heading leading-snug">
              {duel.question}
            </h1>
            <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-base border border-divider text-xs font-mono text-ink-body">
              <Timer size={15} className="text-accent-dark" />
              <span>
                Each Player Starts With <strong className="text-ink-heading">{duel.duration_seconds}s</strong> · 3s Get Ready Countdown
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleStartDuel} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-base border border-divider rounded-2xl p-4">
                <label className="block text-xs font-mono uppercase tracking-wider text-accent-dark font-bold mb-2">
                  Player 1 Name (Left) *
                </label>
                <input
                  type="text"
                  required
                  value={p1Input}
                  onChange={(e) => setP1Input(e.target.value)}
                  placeholder="Enter Player 1 name"
                  className="w-full bg-white border border-divider rounded-xl px-4 py-3 text-ink-heading text-sm focus:outline-none focus:border-accent-dark transition-colors"
                />
              </div>

              <div className="bg-base border border-divider rounded-2xl p-4">
                <label className="block text-xs font-mono uppercase tracking-wider text-amber-700 font-bold mb-2">
                  Player 2 Name (Right) *
                </label>
                <input
                  type="text"
                  required
                  value={p2Input}
                  onChange={(e) => setP2Input(e.target.value)}
                  placeholder="Enter Player 2 name"
                  className="w-full bg-white border border-divider rounded-xl px-4 py-3 text-ink-heading text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!canStart}
              className="w-full py-4 px-6 rounded-2xl btn-primary-action font-headline font-bold text-base uppercase tracking-wider transition-all shadow-sm disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2"
            >
              <Play size={20} weight="fill" />
              <span>{submittingAction ? 'Starting Duel...' : 'Start Countdown Duel'}</span>
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 2. PRE-START 3-SECOND COUNTDOWN (Random starting side revealed)
  if (duel.state === 'countdown') {
    const firstPlayerName = duel.active_player === 1 ? duel.player1_name : duel.player2_name
    const firstSideLabel = duel.active_player === 1 ? 'Left · Player 1' : 'Right · Player 2'
    return (
      <div className="min-h-[75vh] bg-base flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xl bg-white border border-divider rounded-3xl p-8 sm:p-10 shadow-sm text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-accent-dark text-xs font-mono font-bold uppercase mb-4">
            <Hourglass size={15} weight="fill" />
            Get Ready
          </span>
          <h1 className="text-xl sm:text-2xl font-headline font-bold text-ink-heading mb-6">
            {duel.question}
          </h1>

          <div className="bg-base border border-divider rounded-2xl p-6 mb-5">
            <div className="text-6xl sm:text-7xl font-mono font-black text-accent-dark tabular-nums">
              {countdownRemSec}
            </div>
            <p className="text-xs font-mono text-ink-muted uppercase tracking-wider mt-2">
              Starting In...
            </p>
          </div>

          <div className="inline-flex flex-col items-center px-5 py-3 rounded-2xl bg-cyan-50 border border-cyan-200">
            <span className="text-[11px] font-mono uppercase text-accent-dark font-bold">
              First Turn ({firstSideLabel})
            </span>
            <span className="text-lg font-headline font-bold text-ink-heading mt-0.5">
              {firstPlayerName}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // 3. END GAME SCREEN
  if (duel.state === 'finished') {
    const winnerName = duel.winner === 1 ? duel.player1_name : duel.player2_name
    const loserName = duel.loser === 1 ? duel.player1_name : duel.player2_name
    const winnerRemaining = duel.winner === 1 ? displayP1Ms : displayP2Ms

    return (
      <div className="min-h-[75vh] bg-base flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-2xl bg-white border border-divider rounded-3xl p-6 sm:p-10 shadow-sm text-center">
          <div className="w-20 h-20 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center mx-auto mb-5 animate-bounce">
            <Trophy size={42} weight="fill" className="text-amber-500" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono font-bold uppercase mb-3">
            Duel Complete · Time Expired
          </span>

          <h2 className="text-lg sm:text-xl font-bold text-ink-body mb-6">{duel.question}</h2>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-4">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 font-bold block mb-1">
              Winner
            </span>
            <div className="text-3xl sm:text-4xl font-headline font-black text-emerald-950">{winnerName}</div>
            <div className="text-xs font-mono text-emerald-700 mt-1">
              Remaining Time: {formatDuelTime(winnerRemaining)}
            </div>
          </div>

          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-8">
            <span className="text-xs font-mono uppercase tracking-widest text-rose-700 font-bold block mb-1">
              Time Expired
            </span>
            <div className="text-xl font-headline font-bold text-rose-900">{loserName} (00.0s)</div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {duel.is_admin && (
              <button
                type="button"
                onClick={() => void sendDuelAction('reset')}
                className="px-5 py-3 rounded-xl btn-primary-action font-mono text-xs font-bold uppercase cursor-pointer inline-flex items-center gap-2"
              >
                <ClockCounterClockwise size={16} />
                <span>Start Again</span>
              </button>
            )}
            <Link
              href="/"
              className="px-5 py-3 rounded-xl bg-base hover:bg-slate-200 border border-divider text-ink-heading font-mono text-xs font-bold uppercase inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 4. ACTIVE GAME INTERFACE (running / paused)
  const isPaused = duel.state === 'paused'
  const p1Active = duel.active_player === 1
  const p2Active = duel.active_player === 2

  return (
    <div className="min-h-[75vh] bg-base flex flex-col justify-between p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Top Question Banner */}
      <div className="bg-white border border-divider rounded-3xl p-5 sm:p-7 text-center shadow-xs">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-accent-dark text-xs font-mono font-bold uppercase">
            <Sword size={14} weight="fill" />
            Countdown Duel
          </span>
          {isPaused && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-mono font-bold uppercase animate-pulse">
              <Pause size={13} weight="fill" />
              Game Paused
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-headline font-bold text-ink-heading leading-tight">
          {duel.question}
        </h1>
      </div>

      {/* Dual Player Timers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 my-6">
        {/* Player 1 Card (Left) */}
        <div
          className={`rounded-3xl p-6 sm:p-8 border-2 transition-all duration-300 flex flex-col items-center justify-center text-center ${
            p1Active
              ? isPaused
                ? 'bg-white border-amber-400 shadow-md'
                : 'bg-cyan-50/70 border-cyan-500 shadow-lg scale-[1.01]'
              : 'bg-white/70 border-divider opacity-70'
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase mb-3 ${
              p1Active
                ? isPaused
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-cyan-600 text-white animate-pulse'
                : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}
          >
            {p1Active ? (isPaused ? 'Paused Turn' : 'Active Turn') : 'Frozen'}
          </span>

          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-ink-heading truncate max-w-full">
            {duel.player1_name}
          </h2>

          <div
            className={`mt-4 text-5xl sm:text-7xl font-mono font-black tabular-nums tracking-tight ${
              p1Active && displayP1Ms <= 10000 && !isPaused
                ? 'text-rose-600 animate-pulse'
                : p1Active
                ? 'text-accent-dark'
                : 'text-slate-400'
            }`}
          >
            {formatDuelTime(displayP1Ms)}
          </div>
        </div>

        {/* Player 2 Card (Right) */}
        <div
          className={`rounded-3xl p-6 sm:p-8 border-2 transition-all duration-300 flex flex-col items-center justify-center text-center ${
            p2Active
              ? isPaused
                ? 'bg-white border-amber-400 shadow-md'
                : 'bg-cyan-50/70 border-cyan-500 shadow-lg scale-[1.01]'
              : 'bg-white/70 border-divider opacity-70'
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase mb-3 ${
              p2Active
                ? isPaused
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-cyan-600 text-white animate-pulse'
                : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}
          >
            {p2Active ? (isPaused ? 'Paused Turn' : 'Active Turn') : 'Frozen'}
          </span>

          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-ink-heading truncate max-w-full">
            {duel.player2_name}
          </h2>

          <div
            className={`mt-4 text-5xl sm:text-7xl font-mono font-black tabular-nums tracking-tight ${
              p2Active && displayP2Ms <= 10000 && !isPaused
                ? 'text-rose-600 animate-pulse'
                : p2Active
                ? 'text-accent-dark'
                : 'text-slate-400'
            }`}
          >
            {formatDuelTime(displayP2Ms)}
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-divider rounded-3xl p-5 flex flex-col gap-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isPaused || submittingAction}
            onClick={() => void sendDuelAction('pass')}
            className="py-4 px-6 rounded-2xl btn-primary-action font-headline font-bold text-base uppercase tracking-wider transition-all shadow-sm disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2.5"
          >
            <ArrowsLeftRight size={22} weight="bold" />
            <span>Pass Turn</span>
          </button>

          <button
            type="button"
            disabled={submittingAction}
            onClick={() => void sendDuelAction('toggle_pause')}
            className={`py-4 px-6 rounded-2xl font-headline font-bold text-base uppercase tracking-wider transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2.5 ${
              isPaused
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            {isPaused ? <Play size={22} weight="fill" /> : <Pause size={22} weight="fill" />}
            <span>{isPaused ? 'Resume Duel' : 'Pause Duel'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Keyboard size={15} className="text-accent-dark" />
            <kbd className="px-2 py-0.5 rounded bg-base border border-divider text-ink-heading font-bold">Space</kbd>
            <span>= Pass Turn</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="px-2 py-0.5 rounded bg-base border border-divider text-ink-heading font-bold">Enter</kbd>
            <span>= Pause / Resume</span>
          </span>
        </div>
      </div>
    </div>
  )
}
