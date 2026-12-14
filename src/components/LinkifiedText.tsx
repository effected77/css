'use client'

import React from 'react'

const TOKEN_REGEX = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|(?:https?:\/\/|www\.)[^\s<>"']+)/gi

function splitTrailingPunctuation(rawUrl: string): { url: string; trailing: string } {
  let url = rawUrl
  let trailing = ''

  while (/[.,!?;:'"]$/.test(url)) {
    trailing = url.slice(-1) + trailing
    url = url.slice(0, -1)
  }

  // Strip unmatched closing parentheses/brackets
  while (url.endsWith(')') || url.endsWith(']')) {
    const openChar = url.endsWith(')') ? '(' : '['
    const closeChar = url.slice(-1)
    const openCount = url.split(openChar).length - 1
    const closeCount = url.split(closeChar).length - 1
    if (closeCount > openCount) {
      trailing = closeChar + trailing
      url = url.slice(0, -1)
    } else {
      break
    }
  }

  return { url, trailing }
}

function toSafeHttpHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim()
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^www\./i.test(trimmed)
    ? `https://${trimmed}`
    : null
  if (!withScheme) return null
  try {
    const parsed = new URL(withScheme)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.toString()
  } catch {
    return null
  }
}

export default function LinkifiedText({ text }: { text: string }) {
  if (!text) return null

  const parts: React.ReactNode[] = []
  let lastIndex = 0
  const regex = new RegExp(TOKEN_REGEX.source, 'gi')
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    const mdMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/i.exec(token)

    if (mdMatch) {
      const label = mdMatch[1]
      const href = toSafeHttpHref(mdMatch[2])
      if (href) {
        parts.push(
          <a
            key={`link-${match.index}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-700 hover:text-cyan-800 underline underline-offset-2 break-words font-medium"
          >
            {label}
          </a>
        )
      } else {
        parts.push(token)
      }
    } else {
      const { url, trailing } = splitTrailingPunctuation(token)
      const href = toSafeHttpHref(url)
      if (href) {
        parts.push(
          <a
            key={`link-${match.index}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-700 hover:text-cyan-800 underline underline-offset-2 break-all font-medium"
          >
            {url}
          </a>
        )
        if (trailing) parts.push(trailing)
      } else {
        parts.push(token)
      }
    }

    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return <>{parts}</>
}
