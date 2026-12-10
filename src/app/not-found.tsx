'use client'

import Link from 'next/link'
import { ArrowLeft, Warning } from '@phosphor-icons/react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-24 bg-base">
      <div className="max-w-md w-full text-center rounded-2xl bg-white border border-divider p-8 sm:p-10 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-base border border-divider flex items-center justify-center text-accent-dark mx-auto mb-6 shadow-xs">
          <Warning size={28} weight="duotone" />
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-accent-dark block mb-2">
          Error 404
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold font-headline text-ink-heading mb-3">
          Page Not Found
        </h1>

        <p className="text-sm text-ink-body leading-relaxed mb-8">
          The curriculum page or resource you are looking for does not exist or has been relocated.
        </p>

        <Link
          href="/"
          className="btn-primary-action text-xs font-bold uppercase tracking-wider py-2.5 px-5 inline-flex items-center gap-2"
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  )
}
