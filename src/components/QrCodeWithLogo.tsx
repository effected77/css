'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import logo from '@/assets/logo.png'
import { DownloadSimple, Copy, Check, ArrowSquareOut, X, QrCode } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'

interface QrCodeWithLogoProps {
  url: string
  size?: number
  className?: string
  showActions?: boolean
  filename?: string
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function isFinderModule(row: number, col: number, count: number): boolean {
  const inTopLeft = row < 7 && col < 7
  const inTopRight = row < 7 && col >= count - 7
  const inBottomLeft = row >= count - 7 && col < 7
  return inTopLeft || inTopRight || inBottomLeft
}

function drawModernFinder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  fillStyle: string | CanvasGradient
) {
  const outerSize = cell * 7
  const innerCut = cell * 5
  const coreSize = cell * 3

  // Outer rounded blue ring
  ctx.save()
  ctx.fillStyle = fillStyle
  drawRoundedRect(ctx, x, y, outerSize, outerSize, cell * 1.9)
  ctx.fill()

  ctx.fillStyle = '#ffffff'
  drawRoundedRect(ctx, x + cell, y + cell, innerCut, innerCut, cell * 1.25)
  ctx.fill()

  // Center rounded core
  ctx.fillStyle = fillStyle
  drawRoundedRect(ctx, x + cell * 2, y + cell * 2, coreSize, coreSize, cell * 0.85)
  ctx.fill()
  ctx.restore()
}

export function QrCodeWithLogo({
  url,
  size = 180,
  className = '',
  showActions = false,
  filename = 'cssc-qr-code.png',
}: QrCodeWithLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [copied, setCopied] = useState(false)
  const { t, isRTL } = useLanguage()

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas || !url) return

    const renderSize = size * 2
    canvas.width = renderSize
    canvas.height = renderSize
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const qr = QRCode.create(url, { errorCorrectionLevel: 'H' })
    const count = qr.modules.size
    const data = qr.modules.data
    const marginModules = 2
    const cell = renderSize / (count + marginModules * 2)
    const offset = marginModules * cell

    // Clean white rounded backdrop
    ctx.clearRect(0, 0, renderSize, renderSize)
    ctx.fillStyle = '#ffffff'
    drawRoundedRect(ctx, 0, 0, renderSize, renderSize, renderSize * 0.06)
    ctx.fill()

    // CSSC brand blue gradient (navy -> royal blue -> ocean cyan)
    const blueGradient = ctx.createLinearGradient(0, 0, renderSize, renderSize)
    blueGradient.addColorStop(0, '#0b356e')
    blueGradient.addColorStop(0.55, '#124f9c')
    blueGradient.addColorStop(1, '#0e7490')

    // Center quiet zone reserved for CSSC logo (no grey outline)
    const badgeSize = Math.round(renderSize * 0.24)
    const badgeX = Math.round((renderSize - badgeSize) / 2)
    const badgeY = Math.round((renderSize - badgeSize) / 2)
    const clearPad = cell * 0.35

    // Draw modern rounded data modules (skip finder areas & center logo quiet zone)
    ctx.fillStyle = blueGradient
    const dotSize = cell * 0.84
    const dotOffset = (cell - dotSize) / 2
    const dotRadius = dotSize * 0.36

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (!data[r * count + c] || isFinderModule(r, c, count)) continue
        const px = offset + c * cell + dotOffset
        const py = offset + r * cell + dotOffset

        // Skip modules overlapping the center logo badge area for a clean silhouette
        const overlapsCenter =
          px + dotSize > badgeX - clearPad &&
          px < badgeX + badgeSize + clearPad &&
          py + dotSize > badgeY - clearPad &&
          py < badgeY + badgeSize + clearPad
        if (overlapsCenter) continue

        drawRoundedRect(ctx, px, py, dotSize, dotSize, dotRadius)
        ctx.fill()
      }
    }

    // Draw the 3 modern rounded corner finder eyes in CSSC blue
    drawModernFinder(ctx, offset, offset, cell, blueGradient)
    drawModernFinder(ctx, offset + (count - 7) * cell, offset, cell, blueGradient)
    drawModernFinder(ctx, offset, offset + (count - 7) * cell, cell, blueGradient)

    // Draw clean white rounded container for CSSC logo (strictly NO grey outline/stroke)
    ctx.save()
    ctx.fillStyle = '#ffffff'
    drawRoundedRect(ctx, badgeX, badgeY, badgeSize, badgeSize, Math.round(badgeSize * 0.26))
    ctx.fill()
    ctx.restore()

    // Draw centered CSSC logo inside the seamless white rounded container
    const logoImg = new window.Image()
    logoImg.crossOrigin = 'anonymous'
    logoImg.src = typeof logo === 'string' ? logo : logo.src
    logoImg.onload = () => {
      if (cancelled) return
      const pad = Math.round(badgeSize * 0.1)
      const logoSize = badgeSize - pad * 2
      ctx.save()
      drawRoundedRect(
        ctx,
        badgeX + pad,
        badgeY + pad,
        logoSize,
        logoSize,
        Math.round(logoSize * 0.22)
      )
      ctx.clip()
      ctx.drawImage(logoImg, badgeX + pad, badgeY + pad, logoSize, logoSize)
      ctx.restore()
    }

    return () => {
      cancelled = true
    }
  }, [url, size])

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = filename
    a.click()
  }

  const handleCopy = async () => {
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className={`inline-flex flex-col items-center max-w-full ${className}`}>
      <div className="p-2.5 bg-white rounded-2xl border border-blue-100 shadow-sm max-w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          style={{ width: size, height: size, maxWidth: '100%' }}
          className="block rounded-xl"
        />
      </div>

      {showActions && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5 w-full">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0e3f82] hover:bg-[#0b3166] text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <DownloadSimple size={14} weight="bold" />
            <span>{t('qr.download_png', 'Download PNG')}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            {copied ? <Check size={14} weight="bold" /> : <Copy size={14} weight="bold" />}
            <span>{copied ? t('qr.copied', 'Copied!') : t('qr.copy_link', 'Copy Link')}</span>
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold border border-slate-200 transition-colors"
          >
            <ArrowSquareOut size={14} />
            <span>{t('qr.open', 'Open')}</span>
          </a>
        </div>
      )}
    </div>
  )
}

interface QrCodeModalProps {
  isOpen: boolean
  onClose: () => void
  url: string
  title?: string
  subtitle?: string
}

export function QrCodeModal({
  isOpen,
  onClose,
  url,
  title,
  subtitle,
}: QrCodeModalProps) {
  const { t, isRTL } = useLanguage()
  if (!isOpen || !url) return null

  const resolvedTitle = title || t('qr.default_title', 'CSSC QR Code')
  const resolvedSubtitle = subtitle || t('qr.default_subtitle', 'Scan to open link directly')

  const safeFile =
    resolvedTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cssc-qr'

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative text-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className={`absolute top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer ${
            isRTL ? 'left-4' : 'right-4'
          }`}
          aria-label={t('events.close_modal', 'Close')}
        >
          <X size={20} />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0e3f82] text-[10px] font-mono font-bold uppercase mb-2">
          <QrCode size={13} weight="bold" />
          <span>{t('qr.official_badge', 'Official CSSC QR')}</span>
        </div>

        <h3 className="text-lg font-headline font-bold text-[#0e1e2e] leading-snug">{resolvedTitle}</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">{resolvedSubtitle}</p>

        <QrCodeWithLogo
          url={url}
          size={220}
          showActions={true}
          filename={`${safeFile}-qr.png`}
        />

        <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-600 break-all select-all">
          {url}
        </div>
      </div>
    </div>
  )
}
