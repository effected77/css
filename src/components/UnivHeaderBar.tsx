'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { Globe, ShieldCheck, Terminal, UserGear, ArrowSquareOut, Clock } from '@phosphor-icons/react'

export default function UnivHeaderBar({
  onOpenTerminal,
  onOpenPass,
}: {
  onOpenTerminal?: () => void
  onOpenPass?: () => void
}) {
  const { language, setLanguage, t, isRTL } = useLanguage()
  const [isoTime, setIsoTime] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      // ISO 8601 Standard timestamp YYYY-MM-DD HH:mm:ss
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      setIsoTime(`${year}-${month}-${day} ${hours}:${minutes}:${seconds} UTC+1`)
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="bg-[#08121d] text-slate-300 border-b border-slate-800 text-[11px] sm:text-xs z-50 relative selection:bg-cyan-500/30">
      {/* Top Academic Ribbon matching univ-saida.dz */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 font-mono">
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="font-semibold text-slate-200">
            {t('univ.name')}
          </span>
          <span className="text-slate-600 hidden md:inline">|</span>
          <span className="text-slate-400 hidden md:inline">
            {t('univ.faculty')}
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* ISO 8601 Timestamp */}
          <div className="hidden lg:flex items-center gap-1.5 text-cyan-400 font-mono text-[10.5px] bg-slate-900/90 px-2.5 py-0.5 rounded border border-slate-700/60">
            <Clock size={13} className="text-cyan-400" />
            <span className="tracking-wide">{isoTime || 'ISO 8601 Standard'}</span>
          </div>

          {/* Quick Institutional Portal Link to www.univ-saida.dz */}
          <a
            href="https://www.univ-saida.dz"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-slate-300 hover:text-cyan-300 transition-colors font-medium"
            title="University of Saida Official Portal"
          >
            <span>univ-saida.dz</span>
            <ArrowSquareOut size={12} />
          </a>

          {/* Language Switcher Buttons (EN / FR / AR) */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-md p-0.5 font-bold tracking-wider">
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 rounded text-[10px] transition-all ${
                language === 'en'
                  ? 'bg-cyan-500 text-slate-950 font-black shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="English (Main)"
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('fr')}
              className={`px-2 py-0.5 rounded text-[10px] transition-all ${
                language === 'fr'
                  ? 'bg-cyan-500 text-slate-950 font-black shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Français"
            >
              FR
            </button>
            <button
              onClick={() => setLanguage('ar')}
              className={`px-2 py-0.5 rounded text-[10px] transition-all font-sans ${
                language === 'ar'
                  ? 'bg-cyan-500 text-slate-950 font-black shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="العربية (Arabic)"
            >
              عربي
            </button>
          </div>

          {/* Admin link button */}
          <Link
            href="/admin"
            className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="CSSC Club Administration Portal"
          >
            <UserGear size={13} className="text-cyan-400" />
            <span className="font-semibold text-[10.5px] uppercase">{t('nav.admin')}</span>
          </Link>
        </div>
      </div>

      {/* Sub-bar with ISO Compliance & Interactive Club Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1 flex items-center justify-between gap-3 text-[10.5px] text-slate-400">
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="inline-flex items-center gap-1 font-mono text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/80 px-1.5 py-0.2 rounded text-[10px]">
            <ShieldCheck size={12} weight="fill" />
            ISO 8601 & 9001
          </span>
          <span className="truncate hidden sm:inline">
            {t('univ.iso')}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Creative Feature Trigger: Digital Club Pass */}
          <button
            onClick={onOpenPass}
            className="text-cyan-300 hover:text-cyan-200 hover:underline flex items-center gap-1 font-mono font-medium transition-colors"
          >
            <span>{t('nav.digital_pass')}</span>
          </button>

          <span className="text-slate-700">·</span>

          {/* Creative Feature Trigger: CSSC Terminal Shell */}
          <button
            onClick={onOpenTerminal}
            className="flex items-center gap-1 text-slate-300 hover:text-emerald-400 font-mono transition-colors"
          >
            <Terminal size={12} className="text-emerald-400" />
            <span>&gt;_ {t('nav.terminal')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
