import { Badge } from '../common'
import './CreditScoreGauge.css'

const SCORE_TIERS = [
  { score: 50, label: 'Review' },
  { score: 150, label: 'Visa' },
  { score: 300, label: 'Gold' },
  { score: 500, label: 'Platinum' },
]

function getScoreTone(value) {
  if (value === null || value === undefined) return { stroke: '#475569', badge: 'neutral' }
  if (value >= 500) return { stroke: '#60a5fa', badge: 'accent' }
  if (value >= 300) return { stroke: '#f5b841', badge: 'warning' }
  if (value >= 150) return { stroke: '#34d399', badge: 'success' }
  return { stroke: '#fbbf24', badge: 'warning' }
}

/**
 * Semi-circular SVG credit score gauge mapped to NIVORA's 0–500 tier scale.
 */
function CreditScoreGauge({ value, max = 500, category = 'Not Evaluated Yet' }) {
  const hasScore = typeof value === 'number'
  const clamped = hasScore ? Math.max(0, Math.min(value, max)) : 0
  const ratio = clamped / max

  const radius = 92
  const circumference = Math.PI * radius
  const dashOffset = circumference * (1 - ratio)
  const { stroke, badge } = getScoreTone(hasScore ? value : null)

  return (
    <div className="nv-score-gauge">
      <div
        className="nv-score-gauge__svg-wrap"
        role="img"
        aria-label={
          hasScore
            ? `Demo credit score ${value} out of ${max}, category ${category}`
            : 'Credit score not evaluated yet'
        }
      >
        <svg viewBox="0 0 220 128" width="240" height="140" fill="none">
          <path
            d="M 18 112 A 92 92 0 0 1 202 112"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {hasScore && (
            <path
              d="M 18 112 A 92 92 0 0 1 202 112"
              stroke={stroke}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          )}
        </svg>

        <div className="nv-score-gauge__center">
          <span className="nv-score-gauge__value tabular-nums">
            {hasScore ? value : '—'}
          </span>
          <span className="nv-score-gauge__max">
            {hasScore ? `out of ${max}` : 'Pending review'}
          </span>
        </div>
      </div>

      <Badge tone={badge} dot>
        {category}
      </Badge>

      <div className="nv-score-gauge__scale" aria-hidden="true">
        {SCORE_TIERS.map((tier) => {
          const isActive = hasScore && value === tier.score
          return (
            <div
              key={tier.score}
              className={`nv-score-gauge__tier ${isActive ? 'nv-score-gauge__tier--active' : ''}`}
            >
              <span className="nv-score-gauge__tier-num">{tier.score}</span>
              <span>{tier.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CreditScoreGauge
