import { useRef, useState } from 'react'
import { RotateCw, ShieldCheck, Wifi } from 'lucide-react'
import { formatMaskedCardNumber } from '../../utils/formatters'
import './InteractiveCreditCard.css'

const SLOT_CLASSES = [
  'nv-annotation--tl',
  'nv-annotation--tr',
  'nv-annotation--bl',
  'nv-annotation--br',
]

/**
 * Interactive 360° 3D Credit Card with:
 * - Subtle pointer hover tilt + dynamic specular light reflection
 * - Mouse & touch drag-to-rotate (full 360° horizontal inspection)
 * - Smooth front/back flip button & double-click toggle
 * - Optional soft glass annotations anchored cleanly around the card perimeter
 *
 * SECURITY: Always displays masked synthetic/authorized values — never real PAN, CVV, or PIN.
 */
function InteractiveCreditCard({
  variant = 'platinum',
  tierLabel = 'Platinum',
  holderName = 'DEMO CARDHOLDER',
  lastFour = '4829',
  expiry = '09/29',
  network = 'VISA SIGNATURE',
  limitLabel,
  compact = false,
  annotations = [],
  showHint = true,
  className = '',
}) {
  const [rotation, setRotation] = useState({ x: 0, y: 0 })
  const [isFlipped, setIsFlipped] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [glare, setGlare] = useState({ x: 78, y: 20 })
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 })

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const handlePointerDown = (event) => {
    if (prefersReducedMotion) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      baseX: rotation.x,
      baseY: rotation.y,
    }
    setIsDragging(true)
  }

  const handlePointerMove = (event) => {
    if (prefersReducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const pctX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100))
    const pctY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100))
    setGlare({ x: pctX, y: pctY })

    if (dragRef.current.active) {
      const dx = event.clientX - dragRef.current.startX
      const dy = event.clientY - dragRef.current.startY
      const nextY = dragRef.current.baseY + dx * 0.65
      const nextX = Math.max(-28, Math.min(28, dragRef.current.baseX - dy * 0.35))
      setRotation({ x: nextX, y: nextY })
    } else {
      // Subtle hover tilt
      const tiltY = ((pctX - 50) / 50) * 10
      const tiltX = -((pctY - 50) / 50) * 8
      setRotation({ x: tiltX, y: tiltY })
    }
  }

  const handlePointerUp = () => {
    if (dragRef.current.active) {
      dragRef.current.active = false
      setIsDragging(false)
      // Snap cleanly back toward facing front or back after gentle drag
      const normalizedY = ((rotation.y % 360) + 360) % 360
      if (normalizedY > 90 && normalizedY < 270) {
        setIsFlipped((prev) => !prev)
      }
      setRotation({ x: 0, y: 0 })
    }
  }

  const handlePointerLeave = () => {
    if (dragRef.current.active) {
      dragRef.current.active = false
      setIsDragging(false)
    }
    setRotation({ x: 0, y: 0 })
    setGlare({ x: 78, y: 20 })
  }

  const toggleFlip = () => {
    setIsFlipped((prev) => !prev)
    setRotation({ x: 0, y: 0 })
  }

  const effectiveY = rotation.y + (isFlipped ? 180 : 0)
  const visibleAnnotations = annotations.slice(0, 4)
  const hasAnnotations = visibleAnnotations.length > 0

  return (
    <div className={`nv-card3d-shell ${className}`}>
      <div
        className={`nv-card3d-stage ${hasAnnotations ? 'nv-card3d-stage--annotated' : ''}`}
      >
        <div
          className={`nv-card3d-perspective ${compact ? 'nv-card3d-perspective--compact' : ''}`}
          role="img"
          aria-label={`Interactive 3D NIVORA ${tierLabel} credit card (${isFlipped ? 'back view' : 'front view'})`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onDoubleClick={toggleFlip}
        >
          <div
            className={`nv-card3d-body ${isDragging ? '' : 'nv-card3d-body--smooth'}`}
            style={{
              transform: `rotateX(${rotation.x}deg) rotateY(${effectiveY}deg)`,
              '--glare-x': `${glare.x}%`,
              '--glare-y': `${glare.y}%`,
            }}
          >
            {/* FRONT FACE */}
            <div
              className={`nv-card3d-face nv-card3d-front nv-card3d--${variant} ${compact ? 'nv-card3d-face--compact' : ''}`}
            >
              <span className="nv-card3d-glare" aria-hidden="true" />
              <span className="nv-card3d-texture" aria-hidden="true" />

              <div className="nv-card3d__row">
                <span className="nv-card3d__brand">NIVORA</span>
                <span className="nv-card3d__tier">{tierLabel}</span>
              </div>

              <div className="nv-card3d__chip-row">
                <span className="nv-card3d__chip" aria-hidden="true" />
                <Wifi
                  size={18}
                  style={{ transform: 'rotate(90deg)', opacity: 0.72 }}
                  aria-hidden="true"
                />
              </div>

              <div className="nv-card3d__number">{formatMaskedCardNumber(lastFour)}</div>

              <div className="nv-card3d__footer">
                <div>
                  <span className="nv-card3d__meta-label">
                    {limitLabel ? 'Demo Limit' : 'Cardholder'}
                  </span>
                  <span className="nv-card3d__meta-value">
                    {limitLabel || holderName.toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="nv-card3d__meta-label">Valid Thru</span>
                  <span className="nv-card3d__meta-value">{expiry}</span>
                </div>
                <div className="nv-card3d__network">{network}</div>
              </div>
            </div>

            {/* BACK FACE (Never exposes CVV, full PAN, or PIN) */}
            <div
              className={`nv-card3d-face nv-card3d-back nv-card3d--${variant} ${compact ? 'nv-card3d-face--compact' : ''}`}
            >
              <span className="nv-card3d-glare" aria-hidden="true" />
              <span className="nv-card3d-texture" aria-hidden="true" />

              <div className="nv-card3d__stripe" aria-hidden="true" />

              <div className="nv-card3d__back-content">
                <div className="nv-card3d__sig-row">
                  <span className="nv-card3d__signature">Authorized Signature</span>
                  <span className="nv-card3d__cvv-mask">NO CVV</span>
                </div>

                <div className="nv-card3d__back-meta">
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    Card ending •••• {String(lastFour).slice(-4)}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={13} aria-hidden="true" />
                    NIVORA Support
                  </span>
                </div>

                <p className="nv-card3d__back-note">
                  Demo visual only. Never share your card number, CVV, OTP, or PIN with anyone.
                  Official support details will appear here once configured.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Soft floating perimeter annotations */}
        {hasAnnotations && (
          <div className="nv-annotations-layer" aria-label="Card highlights">
            {visibleAnnotations.map((note, idx) => (
              <div
                key={note.label}
                className={`nv-annotation ${SLOT_CLASSES[idx] || 'nv-annotation--tl'}`}
                style={{ animationDelay: `${idx * 90}ms` }}
              >
                <div className="nv-annotation__pill">
                  <span className="nv-annotation__label">{note.label}</span>
                  <span className="nv-annotation__value">{note.value}</span>
                </div>
                <span className="nv-annotation__line" aria-hidden="true" />
                <span className="nv-annotation__dot" aria-hidden="true" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="nv-card3d-controls">
        <button
          type="button"
          className="nv-card3d-flip-btn"
          aria-pressed={isFlipped}
          onClick={toggleFlip}
        >
          <RotateCw size={13} aria-hidden="true" />
          <span>{isFlipped ? 'Show front' : 'Flip card'}</span>
        </button>
        {showHint && (
          <span className="nv-card3d-hint">Hover or drag to rotate · Double-click to flip</span>
        )}
      </div>
    </div>
  )
}

export default InteractiveCreditCard
