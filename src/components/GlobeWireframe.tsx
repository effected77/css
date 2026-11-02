'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface GlobeWireframeProps {
  className?: string
}

export default function GlobeWireframe({ className = '' }: GlobeWireframeProps) {
  const shouldReduceMotion = useReducedMotion()
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (shouldReduceMotion) return

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized mouse offset from window center (-1 to 1)
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      setMousePos({ x, y })
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [shouldReduceMotion])

  // Exact 3D Spherical Projection Constants
  const R = 410 // Sphere radius in SVG viewBox
  const cx = 500
  const cy = 500
  const beta = 22 * (Math.PI / 180) // 22 degree forward pitch tilt

  // 1. Calculate static front-facing Latitude Arcs
  const latitudeArcs: { path: string; isEquator: boolean; isSecondary: boolean }[] = []
  const latDegrees = [-55, -35, -18, 0, 18, 35, 55]

  for (const phiDeg of latDegrees) {
    const phi = (phiDeg * Math.PI) / 180
    const k = -Math.tan(phi) * Math.tan(beta)

    if (k <= -1) {
      const rLat = R * Math.cos(phi)
      const yCenter = cy - R * Math.sin(phi) * Math.cos(beta)
      const semiMajor = rLat
      const semiMinor = rLat * Math.sin(beta)
      latitudeArcs.push({
        path: `M ${cx - semiMajor} ${yCenter} A ${semiMajor} ${semiMinor} 0 1 0 ${cx + semiMajor} ${yCenter} A ${semiMajor} ${semiMinor} 0 1 0 ${cx - semiMajor} ${yCenter}`,
        isEquator: phiDeg === 0,
        isSecondary: phiDeg === 18,
      })
    } else if (k < 1) {
      const a0 = Math.asin(k)
      const startTh = a0
      const endTh = Math.PI - a0
      const rLat = R * Math.cos(phi)

      const pts: string[] = []
      const steps = 48
      for (let i = 0; i <= steps; i++) {
        const th = startTh + (endTh - startTh) * (i / steps)
        const X = rLat * Math.cos(th)
        const Y = R * Math.sin(phi)
        const Z = rLat * Math.sin(th)

        const Xp = X
        const Yp = Y * Math.cos(beta) - Z * Math.sin(beta)

        const screenX = +(cx + Xp).toFixed(1)
        const screenY = +(cy - Yp).toFixed(1)
        pts.push(`${i === 0 ? 'M' : 'L'} ${screenX} ${screenY}`)
      }

      latitudeArcs.push({
        path: pts.join(' '),
        isEquator: phiDeg === 0,
        isSecondary: phiDeg === 18,
      })
    }
  }

  // 2. Calculate static front-facing Longitude Meridian Arcs (Fixed, calm & architectural)
  const meridianArcs: string[] = []
  const meridianDegrees = [-75, -55, -36, -18, 0, 18, 36, 55, 75]

  for (const lamDeg of meridianDegrees) {
    const lam = (lamDeg * Math.PI) / 180
    const A = Math.sin(beta)
    const B = Math.cos(lam) * Math.cos(beta)
    const psi = Math.atan2(B, A)
    const startT = -psi
    const endT = Math.PI - psi

    const pts: string[] = []
    const steps = 48
    for (let i = 0; i <= steps; i++) {
      const t = startT + (endT - startT) * (i / steps)
      const X = R * Math.sin(lam) * Math.cos(t)
      const Y = R * Math.sin(t)
      const Z = R * Math.cos(lam) * Math.cos(t)

      const Xp = X
      const Yp = Y * Math.cos(beta) - Z * Math.sin(beta)

      const screenX = +(cx + Xp).toFixed(1)
      const screenY = +(cy - Yp).toFixed(1)
      pts.push(`${i === 0 ? 'M' : 'L'} ${screenX} ${screenY}`)
    }

    meridianArcs.push(pts.join(' '))
  }

  // Equator path for laser pulse animation
  const equatorPath = latitudeArcs.find((lat) => lat.isEquator)?.path || ''
  // Secondary latitude path for ambient signal pulse
  const secondaryPath = latitudeArcs.find((lat) => lat.isSecondary)?.path || ''

  // Key network intersection coordinates for subtle pulsing node dots
  const networkNodes = [
    { x: 144.9, y: 576.8, delay: 0 },
    { x: 295.0, y: 633.0, delay: 0.6 },
    { x: 500.0, y: 653.6, delay: 1.2 },
    { x: 705.0, y: 633.0, delay: 1.8 },
    { x: 855.1, y: 576.8, delay: 2.4 },
    // Secondary parallel nodes
    { x: 211.7, y: 440.0, delay: 0.4 },
    { x: 500.0, y: 490.0, delay: 1.0 },
    { x: 788.3, y: 440.0, delay: 1.6 },
  ]

  return (
    <motion.div
      className={`pointer-events-none select-none aspect-square w-full h-full max-w-none flex items-center justify-center ${className}`}
      animate={
        shouldReduceMotion
          ? false
          : {
              x: mousePos.x * 12,
              y: mousePos.y * 10,
            }
      }
      transition={{ type: 'spring', stiffness: 45, damping: 20, mass: 0.8 }}
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          {/* Subtle radial depth gradient for 3D sphere volume */}
          <radialGradient id="globeDepthGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5ce1e6" stopOpacity="0.08" />
            <stop offset="60%" stopColor="#0e7490" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
          </radialGradient>

          {/* Glowing filter for traveling signal beams (Koyeb reverse-engineered) */}
          <filter id="cyanBeamGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Linear gradient along equator path */}
          <linearGradient id="beamGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0e7490" stopOpacity="0.2" />
            <stop offset="60%" stopColor="#5ce1e6" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>

        <style>{`
          @keyframes travelEquator {
            0% {
              stroke-dashoffset: 1200;
              opacity: 0;
            }
            8% {
              opacity: 1;
            }
            88% {
              opacity: 1;
            }
            100% {
              stroke-dashoffset: -250;
              opacity: 0;
            }
          }

          @keyframes travelSecondary {
            0% {
              stroke-dashoffset: 1000;
              opacity: 0;
            }
            12% {
              opacity: 0.75;
            }
            82% {
              opacity: 0.75;
            }
            100% {
              stroke-dashoffset: -200;
              opacity: 0;
            }
          }

          @keyframes nodePulse {
            0%, 100% {
              transform: scale(1);
              opacity: 0.4;
            }
            50% {
              transform: scale(1.6);
              opacity: 0.9;
            }
          }

          .pulse-equator {
            animation: travelEquator 4.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }

          .pulse-secondary {
            animation: travelSecondary 6.2s cubic-bezier(0.4, 0, 0.2, 1) infinite 1.8s;
          }
        `}</style>

        {/* 1. Globe Volume Depth Fill */}
        <circle cx={cx} cy={cy} r={R} fill="url(#globeDepthGlow)" />

        {/* 2. Outer Silhouette Circle (Always a 100% Perfect Round Sphere) */}
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="none"
          stroke="rgba(14, 30, 46, 0.20)"
          strokeWidth="1.2"
        />

        {/* 3. Static Front-facing Latitude Rings */}
        {latitudeArcs.map((lat, idx) => (
          <path
            key={`lat-${idx}`}
            d={lat.path}
            fill="none"
            stroke={lat.isEquator ? 'rgba(14, 116, 144, 0.28)' : 'rgba(14, 30, 46, 0.12)'}
            strokeWidth={lat.isEquator ? '1.3' : '1.0'}
          />
        ))}

        {/* 4. Static Front-facing Longitude Meridian Rings (No distracting spinning) */}
        {meridianArcs.map((pathStr, idx) => (
          <path
            key={`meridian-${idx}`}
            d={pathStr}
            fill="none"
            stroke="rgba(14, 30, 46, 0.12)"
            strokeWidth="1.0"
          />
        ))}

        {!shouldReduceMotion && (
          <>
            {/* 5. Reverse-Engineered Primary Data Beam Pulse along Equator */}
            {equatorPath && (
              <path
                d={equatorPath}
                fill="none"
                stroke="url(#beamGradient)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="180 1200"
                filter="url(#cyanBeamGlow)"
                className="pulse-equator"
              />
            )}

            {/* 6. Secondary Data Beam Pulse along Upper Latitude */}
            {secondaryPath && (
              <path
                d={secondaryPath}
                fill="none"
                stroke="#5ce1e6"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray="140 1000"
                filter="url(#cyanBeamGlow)"
                className="pulse-secondary"
              />
            )}

            {/* 7. Subtle Network Node Intersection Pulses */}
            {networkNodes.map((node, i) => (
              <g key={`node-${i}`} transform={`translate(${node.x}, ${node.y})`}>
                {/* Outer subtle glow ring */}
                <circle
                  r="5"
                  fill="none"
                  stroke="#5ce1e6"
                  strokeWidth="1"
                  style={{
                    animation: `nodePulse 3.2s ease-in-out infinite ${node.delay}s`,
                    transformOrigin: 'center',
                  }}
                />
                {/* Core crisp point */}
                <circle r="2" fill="#0e7490" />
              </g>
            ))}
          </>
        )}
      </svg>
    </motion.div>
  )
}
