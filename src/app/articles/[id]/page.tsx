'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { ArrowLeft, WarningCircle } from '@phosphor-icons/react'

interface ArticleData {
  id: string
  title: string
  description?: string
  date?: string
  cover_image?: string
  html_content: string
  css_content?: string
  folder: string
  images?: string[]
  created_at: string
  updated_at: string
}

function rewriteRelativeAssets(html: string, folder: string): string {
  if (!html) return ''
  const basePath = `/assets/articles/${folder}/`

  // Rewrite src="..." and href="..." relative filenames (not starting with http, https, data:, /, #)
  let out = html.replace(
    /(\b(?:src|poster)\s*=\s*["'])(?:\.\/)?(?!https?:\/\/|data:|\/|#)([^"']+)(["'])/gi,
    `$1${basePath}$2$3`
  )

  // Rewrite CSS url(...) relative filenames
  out = out.replace(
    /(url\(\s*["']?)(?:\.\/)?(?!https?:\/\/|data:|\/|#)([^"')]+)(["']?\s*\))/gi,
    `$1${basePath}$2$3`
  )

  return out
}

export default function ArticlePage() {
  const params = useParams()
  const articleId = String(params.id)
  const { t, isRTL } = useLanguage()

  const [article, setArticle] = useState<ArticleData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const res = await fetch(`/api/articles/${articleId}`, { cache: 'no-store' })
        if (!res.ok) {
          if (active) {
            if (res.status === 403) setUnavailable(true)
            else setNotFound(true)
          }
          return
        }
        const data: ArticleData = await res.json()
        if (active) setArticle(data)
      } catch {
        if (active) setNotFound(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [articleId])

  const renderedHtml = useMemo(() => {
    if (!article) return ''
    return rewriteRelativeAssets(article.html_content || '', article.folder || article.id)
  }, [article])

  const renderedCss = useMemo(() => {
    if (!article?.css_content) return ''
    return rewriteRelativeAssets(article.css_content, article.folder || article.id)
  }, [article])

  if (loading) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-mono text-slate-400">{t('article.loading')}</p>
      </div>
    )
  }

  if (unavailable) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center mx-auto mb-4">
          <WarningCircle size={36} />
        </div>
        <h1 className="text-2xl font-headline font-black text-white">{t('article.unavailable_title')}</h1>
        <p className="text-sm text-slate-400 mt-2">{t('article.unavailable_desc')}</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>{t('article.back_home')}</span>
        </Link>
      </div>
    )
  }

  if (notFound || !article) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-400 flex items-center justify-center mx-auto mb-4">
          <WarningCircle size={36} />
        </div>
        <h1 className="text-2xl font-headline font-black text-white">{t('article.not_found_title')}</h1>
        <p className="text-sm text-slate-400 mt-2">{t('article.not_found_desc')}</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs uppercase font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>{t('article.back_home')}</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full min-h-[60vh]">
      {renderedCss && <style dangerouslySetInnerHTML={{ __html: renderedCss }} />}
      <div
        className="article-html-content w-full"
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    </div>
  )
}
