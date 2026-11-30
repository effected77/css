'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal as TerminalIcon, X, CornersOut, Minus } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'

interface CommandHistory {
  command: string
  output: React.ReactNode
}

export default function TerminalModal({
  isOpen,
  onClose,
  onOpenPass,
}: {
  isOpen: boolean
  onClose: () => void
  onOpenPass?: () => void
}) {
  const { language, setLanguage, t } = useLanguage()
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<CommandHistory[]>([
    {
      command: 'motd',
      output: (
        <div className="space-y-1 text-slate-300">
          <p className="text-cyan-400 font-bold">
            ⚡ Welcome to CSSC Linux Shell v2.4 · University of Saida Dr. Moulay Tahar
          </p>
          <p className="text-slate-400 text-xs">
            Faculty of MIT · Scientific Club System · ISO 8601 Standard Enabled
          </p>
          <p className="text-emerald-400 text-xs">
            Type <span className="text-white bg-slate-800 px-1 rounded">help</span> to view available commands.
          </p>
        </div>
      ),
    },
  ])
  const [matrixActive, setMatrixActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const terminalEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [isOpen])

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  const executeCommand = async (rawCmd: string) => {
    const trimmed = rawCmd.trim()
    const [base, ...args] = trimmed.split(' ')
    const cmd = base.toLowerCase()

    let out: React.ReactNode = null

    switch (cmd) {
      case 'help':
        out = (
          <div className="space-y-1 text-xs">
            <p className="text-cyan-300 font-bold">Available CSSC Shell Commands:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 font-mono text-slate-300">
              <div><span className="text-emerald-400 font-bold">events</span> - List all workshops & bootcamps</div>
              <div><span className="text-emerald-400 font-bold">members</span> - Display club roster & executive board</div>
              <div><span className="text-emerald-400 font-bold">univ</span> - University of Saida information</div>
              <div><span className="text-emerald-400 font-bold">pass</span> - Open Digital Club Membership Pass</div>
              <div><span className="text-emerald-400 font-bold">lang [en|fr|ar]</span> - Switch interface language</div>
              <div><span className="text-emerald-400 font-bold">date</span> - Print current ISO 8601 timestamp</div>
              <div><span className="text-emerald-400 font-bold">matrix</span> - Toggle cyberpunk matrix stream</div>
              <div><span className="text-emerald-400 font-bold">whoami</span> - Display session identity</div>
              <div><span className="text-emerald-400 font-bold">clear</span> - Clear terminal screen</div>
              <div><span className="text-emerald-400 font-bold">exit</span> - Close terminal window</div>
            </div>
          </div>
        )
        break

      case 'events':
        try {
          const res = await fetch('/api/events')
          const events = await res.json()
          if (Array.isArray(events)) {
            out = (
              <div className="space-y-2 text-xs">
                <p className="text-cyan-300 font-bold">📅 CSSC Technical Workshops Timeline:</p>
                <div className="space-y-1">
                  {events.map((ev: any, idx: number) => (
                    <div key={idx} className="flex flex-wrap items-baseline gap-2">
                      <span className="text-emerald-400 font-mono font-bold">[{ev.date}]</span>
                      <span className="text-white font-semibold">{ev.title}</span>
                      <span className="text-slate-400 font-mono text-[11px]">({ev.duration_days || 1}d) @ {ev.location}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          }
        } catch {
          out = <p className="text-rose-400">Error retrieving events.</p>
        }
        break

      case 'members':
        try {
          const res = await fetch('/api/members')
          const members = await res.json()
          if (Array.isArray(members)) {
            out = (
              <div className="space-y-2 text-xs">
                <p className="text-cyan-300 font-bold">👥 CSSC Club Members & Executive Board:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {members.slice(0, 10).map((m: any) => (
                    <div key={m.id} className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-white font-bold">{m.name}</div>
                      <div className="text-cyan-400 text-[11px] font-mono">{m.postion}</div>
                    </div>
                  ))}
                </div>
                {members.length > 10 && (
                  <p className="text-slate-400 text-[11px] italic">...and {members.length - 10} more registered members.</p>
                )}
              </div>
            )
          }
        } catch {
          out = <p className="text-rose-400">Error retrieving members.</p>
        }
        break

      case 'univ':
        out = (
          <div className="space-y-1 text-xs">
            <p className="text-cyan-300 font-bold">🏫 University of Saida Dr. Moulay Tahar</p>
            <p className="text-slate-300">Algerian Public Higher Education Institution, Founded 1986</p>
            <p className="text-slate-400">Official Portal: <a href="https://www.univ-saida.dz" target="_blank" rel="noreferrer" className="text-emerald-400 underline">https://www.univ-saida.dz</a></p>
            <p className="text-slate-400">Faculties: MIT (Math, Computer Science & Telecom), Science & Tech, Medicine...</p>
            <p className="text-slate-400">Standard: ISO 8601 & MESRS Club Accreditation N° 2024/09</p>
          </div>
        )
        break

      case 'pass':
        if (onOpenPass) {
          onClose()
          onOpenPass()
          return
        }
        out = <p className="text-emerald-400">Opening Digital Club Pass generator...</p>
        break

      case 'lang':
        const target = args[0]?.toLowerCase()
        if (target === 'en' || target === 'fr' || target === 'ar') {
          setLanguage(target as any)
          out = <p className="text-emerald-400">✓ Interface language changed to {target.toUpperCase()} successfully.</p>
        } else {
          out = <p className="text-amber-400">Usage: lang [en | fr | ar]</p>
        }
        break

      case 'date':
        out = (
          <p className="text-emerald-400 font-mono">
            {new Date().toISOString()} (ISO 8601 Standard UTC+1)
          </p>
        )
        break

      case 'matrix':
        setMatrixActive(!matrixActive)
        out = <p className="text-emerald-400">Matrix mode {matrixActive ? 'disabled' : 'activated'}! 🟢</p>
        break

      case 'whoami':
        out = (
          <div className="text-xs space-y-1">
            <p className="text-emerald-400 font-bold">guest@univ-saida.dz (Student Session)</p>
            <p className="text-slate-400">Role: Aspiring Software Engineer / CSSC Member</p>
            <p className="text-slate-400">Host: CSSC Web Terminal 2026.11</p>
          </div>
        )
        break

      case 'sudo':
        out = (
          <p className="text-rose-400 font-mono">
            Permission denied: You need executive board authorization to execute administrative superuser commands. Please visit /admin.
          </p>
        )
        break

      case 'clear':
        setHistory([])
        setInput('')
        return

      case 'exit':
      case 'quit':
        onClose()
        return

      case '':
        out = null
        break

      default:
        out = (
          <p className="text-rose-400 text-xs">
            zsh: command not found: {cmd}. Type <span className="text-white font-bold">help</span> for a list of commands.
          </p>
        )
        break
    }

    setHistory((prev) => [...prev, { command: rawCmd, output: out }])
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-3xl bg-[#08121d] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[520px] font-mono text-xs sm:text-sm selection:bg-emerald-500 selection:text-slate-950"
        >
          {/* Terminal Title Bar */}
          <div className="bg-[#0e1e2e] px-4 py-2.5 border-b border-slate-800 flex items-center justify-between select-none">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="text-slate-400 font-bold ml-2 text-xs flex items-center gap-1.5">
                <TerminalIcon size={14} className="text-emerald-400" />
                <span>cssc@univ-saida: ~</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Close terminal"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Terminal Body */}
          <div
            className={`flex-grow p-4 overflow-y-auto space-y-3 relative ${
              matrixActive ? 'bg-[radial-gradient(#052e16_1px,transparent_1px)] [background-size:16px_16px]' : ''
            }`}
            onClick={() => inputRef.current?.focus()}
          >
            {history.map((item, index) => (
              <div key={index} className="space-y-1">
                {item.command && (
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="text-emerald-400 font-bold">guest@cssc:~$</span>
                    <span className="text-white">{item.command}</span>
                  </div>
                )}
                {item.output && <div className="pl-4">{item.output}</div>}
              </div>
            ))}

            {/* Current Input Line */}
            <div className="flex items-center gap-2 text-slate-400 pt-1">
              <span className="text-emerald-400 font-bold shrink-0">guest@cssc:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-grow bg-transparent text-white focus:outline-none font-mono caret-emerald-400"
                autoFocus
                placeholder="type 'help'..."
              />
            </div>
            <div ref={terminalEndRef} />
          </div>

          {/* Terminal Footer Info */}
          <div className="px-4 py-1.5 bg-[#0e1e2e]/80 border-t border-slate-800 text-[10px] text-slate-500 flex items-center justify-between">
            <span>UNIX UTF-8 · University of Saida Dr. Moulay Tahar · Faculty of MIT</span>
            <span>Press Enter to run · Type 'exit' to close</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
