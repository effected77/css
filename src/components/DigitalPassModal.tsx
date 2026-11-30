'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Printer,
  ShieldCheck,
  QrCode,
  GraduationCap,
  Sparkle,
  IdentificationCard,
  CheckCircle,
} from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'

export default function DigitalPassModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const { t, language } = useLanguage()
  const [name, setName] = useState('Amine BELKACEMI')
  const [matricule, setMatricule] = useState('232338019482')
  const [department, setDepartment] = useState('L3 Computer Science (Informatique)')
  const [isGenerated, setIsGenerated] = useState(true)

  const cardRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    window.print()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-6"
        >
          {/* Header */}
          <div className="bg-[#0e1e2e] text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#08121d] border border-cyan-400/40 p-1 flex items-center justify-center">
                <Image src={logo} alt="Logo" width={32} height={32} className="object-contain" />
              </div>
              <div>
                <h2 className="font-headline font-bold text-base sm:text-lg">
                  {t('pass.title')}
                </h2>
                <p className="text-xs font-mono text-cyan-400">
                  {t('pass.univ_affiliation')} · Faculty of MIT
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Form Input Customizer */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 font-semibold mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 font-semibold mb-1">
                  {t('pass.student_id')}
                </label>
                <input
                  type="text"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 font-semibold mb-1">
                  {t('pass.department')}
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>
            </div>

            {/* THE PASS CARD (Styled for High Quality Presentation & Printing) */}
            <div
              ref={cardRef}
              className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0a1826] via-[#0e2439] to-[#08121d] text-white p-6 sm:p-7 shadow-xl border border-cyan-500/30 font-body select-none"
            >
              {/* Decorative Tech Grid Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Card Header */}
              <div className="flex items-start justify-between border-b border-slate-700/80 pb-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#08121d] border border-cyan-400/50 p-1 flex items-center justify-center shrink-0 shadow-md">
                    <Image src={logo} alt="Logo" width={40} height={40} className="object-contain" />
                  </div>
                  <div>
                    <div className="font-headline font-black text-xl tracking-tight text-white leading-none">
                      CSSC SAIDA
                    </div>
                    <div className="text-[11px] font-mono text-cyan-400 font-semibold mt-0.5">
                      Computer Science Students Club
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Université Dr. Moulay Tahar de Saïda
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-800/80 px-2 py-0.5 rounded">
                    <ShieldCheck size={12} weight="fill" />
                    ISO 8601 COMPLIANT
                  </span>
                  <div className="text-[9px] font-mono text-slate-400 mt-1">
                    Academic Year 2024-2025
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="grid grid-cols-3 gap-4 my-5 items-center relative z-10">
                <div className="col-span-2 space-y-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                      Member Name
                    </span>
                    <span className="font-headline font-bold text-lg text-white block">
                      {name || 'Student Name'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                        Matricule / ID
                      </span>
                      <span className="font-mono text-cyan-300 font-semibold text-xs">
                        {matricule || '2024-MIT-000'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                        Status
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-mono font-bold text-xs">
                        <CheckCircle size={12} weight="fill" />
                        ACTIVE
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                      Academic Department
                    </span>
                    <span className="text-xs text-slate-300 font-medium">
                      {department || 'Faculty of MIT'}
                    </span>
                  </div>
                </div>

                {/* Right: Security QR Stamp */}
                <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-900/80 border border-slate-700/80 text-center">
                  <div className="w-16 h-16 bg-white rounded-lg p-1.5 flex items-center justify-center shadow-inner">
                    <QrCode size={52} className="text-slate-900" />
                  </div>
                  <span className="font-mono text-[9px] text-cyan-400 mt-2 font-bold tracking-wider">
                    VERIFIED PASS
                  </span>
                  <span className="font-mono text-[8px] text-slate-500">
                    ID: {matricule.slice(-4) || '2024'}
                  </span>
                </div>
              </div>

              {/* Card Footer Barcode & Accreditation */}
              <div className="border-t border-slate-700/80 pt-3 flex items-center justify-between text-[9px] font-mono text-slate-400 relative z-10">
                <div className="flex items-center gap-1.5">
                  <GraduationCap size={14} className="text-cyan-400" />
                  <span>Faculty of MIT · Dr. Moulay Tahar University Saïda</span>
                </div>

                <div className="tracking-widest text-slate-500 font-bold">
                  ||||| ||| ||||||| |||||
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500 font-mono">
                Official student card for workshop attendance & lab access.
              </span>

              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-cyan-400 hover:text-cyan-300 border border-slate-700 font-mono text-xs font-bold shadow-md hover:bg-slate-800 transition-colors"
              >
                <Printer size={16} />
                <span>{t('pass.download_btn')}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
