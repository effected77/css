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

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function linkifyArticleTextSegments(html: string): string {
  // Split into HTML tags vs text nodes, and skip inside <script>, <style>, or <a> tags
  const parts = html.split(/(<[^>]+>)/g)
  let insideIgnoredTag = false

  return parts
    .map((part) => {
      if (part.startsWith('<')) {
        if (/^<(script|style|a)\b/i.test(part)) insideIgnoredTag = true
        else if (/^<\/(script|style|a)\b/i.test(part)) insideIgnoredTag = false
        return part
      }
      if (insideIgnoredTag || !part) return part

      return part.replace(
        /\(([^)]+)\)\[((?:https?:\/\/|www\.)[^\s\]]+)\]|\[([^\]]+)\]\(((?:https?:\/\/|www\.)[^\s)]+)\)/gi,
        (full, pLabel, pUrl, mLabel, mUrl) => {
          const label = pLabel ?? mLabel
          const rawUrl = (pUrl ?? mUrl).trim()
          const href = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
          try {
            const parsed = new URL(href)
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return full
            return `<a href="${escapeHtmlAttr(parsed.toString())}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;text-underline-offset:3px;">${label}</a>`
          } catch {
            return full
          }
        }
      )
    })
    .join('')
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

  return linkifyArticleTextSegments(out)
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
      <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-[70vh] bg-base flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="w-10 h-10 border-3 border-accent-dark border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-mono text-ink-body">{t('article.loading')}</p>
      </div>
    )
  }

  if (unavailable) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-[70vh] bg-base flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center rounded-3xl bg-white border border-divider p-8 sm:p-10 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-5">
            <WarningCircle size={34} weight="duotone" />
          </div>
          <h1 className="text-2xl font-headline font-bold text-ink-heading mb-2">
            {t('article.unavailable_title')}
          </h1>
          <p className="text-sm text-ink-body leading-relaxed mb-7">
            {t('article.unavailable_desc')}
          </p>
          <Link
            href="/"
            className="btn-primary-action inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono uppercase font-bold"
          >
            <ArrowLeft size={16} />
            <span>{t('article.back_home')}</span>
          </Link>
        </div>
      </div>
    )
  }

  if (notFound || !article) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-[70vh] bg-base flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center rounded-3xl bg-white border border-divider p-8 sm:p-10 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-5">
            <WarningCircle size={34} weight="duotone" />
          </div>
          <h1 className="text-2xl font-headline font-bold text-ink-heading mb-2">
            {t('article.not_found_title')}
          </h1>
          <p className="text-sm text-ink-body leading-relaxed mb-7">
            {t('article.not_found_desc')}
          </p>
          <Link
            href="/"
            className="btn-primary-action inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono uppercase font-bold"
          >
            <ArrowLeft size={16} />
            <span>{t('article.back_home')}</span>
          </Link>
        </div>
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
