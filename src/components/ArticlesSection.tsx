'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, CalendarBlank, QrCode } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'
import { QrCodeModal } from '@/components/QrCodeWithLogo'
import LinkifiedText from './LinkifiedText'

interface PublicArticle {
  id: string
  title: string
  description?: string
  date?: string
  cover_image?: string
  folder: string
  images?: string[]
  created_at: string
  updated_at: string
}

export default function ArticlesSection() {
  const [articles, setArticles] = useState<PublicArticle[]>([])
  const [loaded, setLoaded] = useState(false)
  const [qrModal, setQrModal] = useState<{ open: boolean; url: string; title: string }>({
    open: false,
    url: '',
    title: '',
  })
  const shouldReduceMotion = useReducedMotion()
  const router = useRouter()
  const { t, isRTL } = useLanguage()

  const getArticleDirectUrl = (id: string) => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://css-club.univ-saida.dz'
    return `${origin}/articles/${id}`
  }

  useEffect(() => {
    fetch('/api/articles?public=1', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setArticles(data)
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  if (!loaded || articles.length === 0) return null

  return (
    <section
      id="articles"
      dir={isRTL ? 'rtl' : 'ltr'}
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-divider"
    >
      <div className="mb-10 sm:mb-12 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold font-headline text-ink-heading">
          {t('articles.title')}
        </h2>
        <p className="text-sm sm:text-base text-ink-body mt-2 max-w-2xl mx-auto">
          {t('articles.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((art, index) => {
          const coverImg = art.cover_image || (art.images && art.images.length > 0 ? art.images[0] : null)
          const dateLabel = art.date || (art.updated_at ? art.updated_at.split('T')[0] : '')

          return (
            <motion.div
              key={art.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              onClick={() => router.push(`/articles/${art.id}`)}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  router.push(`/articles/${art.id}`)
                }
              }}
              className="group relative min-h-[380px] sm:min-h-[420px] rounded-2xl overflow-hidden border border-divider bg-surface shadow-xs hover:shadow-lg hover:border-accent/60 transition-all flex flex-col justify-end cursor-pointer"
            >
              {/* Top-right QR Code button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setQrModal({
                    open: true,
                    url: getArticleDirectUrl(art.id),
                    title: art.title,
                  })
                }}
                className="absolute top-3 right-3 z-20 p-2 rounded-xl bg-white/90 hover:bg-white text-slate-800 border border-slate-200/80 shadow-sm transition-transform hover:scale-105 cursor-pointer"
                title="QR Code"
                aria-label={`QR Code for ${art.title}`}
              >
                <QrCode size={18} weight="bold" />
              </button>

              {coverImg && (
                <>
                  <img
                    src={coverImg}
                    alt={art.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08121d] via-[#08121d]/70 to-[#08121d]/15" />
                </>
              )}

              <div className="relative z-10 p-6 flex flex-col justify-end gap-2">
                {dateLabel && (
                  <div
                    className={`flex items-center gap-1.5 text-[11px] font-mono ${
                      coverImg ? 'text-cyan-300/90' : 'text-ink-muted'
                    }`}
                  >
                    <CalendarBlank size={13} />
                    <span>{dateLabel}</span>
                  </div>
                )}

                <h3
                  className={`text-xl sm:text-2xl font-bold font-headline line-clamp-2 transition-colors ${
                    coverImg
                      ? 'text-white group-hover:text-cyan-300'
                      : 'text-ink-heading group-hover:text-accent-dark'
                  }`}
                >
                  {art.title}
                </h3>

                {art.description && (
                  <p
                    className={`text-sm leading-relaxed line-clamp-3 ${
                      coverImg ? 'text-slate-200' : 'text-ink-body'
                    }`}
                  >
                    <LinkifiedText
                      text={art.description}
                      linkClassName={
                        coverImg
                          ? 'text-cyan-300 hover:text-white underline underline-offset-2 font-medium'
                          : undefined
                      }
                    />
                  </p>
                )}

                <div className="pt-2">
                  <Link
                    href={`/articles/${art.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className={`inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                      coverImg
                        ? 'text-cyan-400 hover:text-white'
                        : 'text-accent-dark hover:text-ink-heading'
                    }`}
                  >
                    <span>{t('articles.read_btn')}</span>
                    <ArrowRight size={14} weight="bold" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <QrCodeModal
        isOpen={qrModal.open}
        onClose={() => setQrModal((prev) => ({ ...prev, open: false }))}
        url={qrModal.url}
        title={qrModal.title}
        subtitle={t('articles.read_btn')}
      />
    </section>
  )
}
