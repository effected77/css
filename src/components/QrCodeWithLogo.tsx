'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import logo from '@/assets/logo.png'
import { DownloadSimple, Copy, Check, ArrowSquareOut, X, QrCode } from '@phosphor-icons/react'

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
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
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

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas || !url) return

    // Render QR at 2x scale for crisp Retina/print export
    const renderSize = size * 2

    QRCode.toCanvas(
      canvas,
      url,
      {
        width: renderSize,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#0e1e2e',
          light: '#ffffff',
        },
      },
      (err) => {
        if (err || cancelled) return
        // node-qrcode overwrites inline canvas.style.width/height with renderSize (2x),
        // so pin visual CSS dimensions back to `size` so it fits cleanly inside containers.
        canvas.style.width = `${size}px`
        canvas.style.height = `${size}px`
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const logoImg = new window.Image()
        logoImg.crossOrigin = 'anonymous'
        logoImg.src = typeof logo === 'string' ? logo : logo.src
        logoImg.onload = () => {
          if (cancelled) return
          // ~23% center area fits safely within H-level 30% error correction tolerance
          const badgeSize = Math.round(renderSize * 0.24)
          const pad = Math.round(badgeSize * 0.14)
          const x = Math.round((renderSize - badgeSize) / 2)
          const y = Math.round((renderSize - badgeSize) / 2)

          ctx.save()
          ctx.fillStyle = '#ffffff'
          drawRoundedRect(ctx, x, y, badgeSize, badgeSize, Math.round(badgeSize * 0.22))
          ctx.fill()
          ctx.lineWidth = Math.max(2, Math.round(renderSize * 0.008))
          ctx.strokeStyle = '#cbd5e1'
          ctx.stroke()

          // Clip inner logo cleanly
          const logoSize = badgeSize - pad * 2
          drawRoundedRect(
            ctx,
            x + pad,
            y + pad,
            logoSize,
            logoSize,
            Math.round(logoSize * 0.2)
          )
          ctx.clip()
          ctx.drawImage(logoImg, x + pad, y + pad, logoSize, logoSize)
          ctx.restore()
        }
      }
    )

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
      <div className="p-2 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          style={{ width: size, height: size, maxWidth: '100%' }}
          className="block rounded-xl"
        />
      </div>

      {showActions && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3 w-full">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <DownloadSimple size={14} weight="bold" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            {copied ? <Check size={14} weight="bold" /> : <Copy size={14} weight="bold" />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold border border-slate-200 transition-colors"
          >
            <ArrowSquareOut size={14} />
            <span>Open</span>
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
  title = 'CSSC QR Code',
  subtitle = 'Scan to open link directly',
}: QrCodeModalProps) {
  if (!isOpen || !url) return null

  const safeFile =
    title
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
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close QR Modal"
        >
          <X size={20} />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-[10px] font-mono font-bold uppercase mb-2">
          <QrCode size={13} weight="bold" />
          <span>Official CSSC QR</span>
        </div>

        <h3 className="text-lg font-headline font-bold text-[#0e1e2e] leading-snug">{title}</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">{subtitle}</p>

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
