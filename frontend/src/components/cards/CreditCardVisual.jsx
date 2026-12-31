import { Wifi } from 'lucide-react'
import { formatMaskedCardNumber } from '../../utils/formatters'
import './CreditCardVisual.css'

/**
 * Reusable metallic credit card visual.
 * Always renders masked synthetic digits — never expose real PANs or CVVs.
 */
function CreditCardVisual({
  variant = 'platinum',
  tierLabel = 'Platinum',
  holderName = 'CARDHOLDER NAME',
  lastFour = '4829',
  expiry = '09/29',
  network = 'VISA SIGNATURE',
  limitLabel,
  compact = false,
  className = '',
}) {
  const classes = [
    'nv-credit-card',
    `nv-credit-card--${variant}`,
    compact ? 'nv-credit-card--compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="img" aria-label={`NIVORA ${tierLabel} credit card preview`}>
      <div className="nv-credit-card__row">
        <span className="nv-credit-card__brand">NIVORA</span>
        <span className="nv-credit-card__tier">{tierLabel}</span>
      </div>

      <div className="nv-credit-card__chip-row">
        <span className="nv-credit-card__chip" aria-hidden="true" />
        <Wifi
          size={18}
          className="nv-credit-card__contactless"
          style={{ transform: 'rotate(90deg)' }}
          aria-hidden="true"
        />
      </div>

      <div className="nv-credit-card__number">{formatMaskedCardNumber(lastFour)}</div>

      <div className="nv-credit-card__footer">
        <div>
          <span className="nv-credit-card__meta-label">
            {limitLabel ? 'Approved Limit' : 'Cardholder'}
          </span>
          <span className="nv-credit-card__meta-value">
            {limitLabel || holderName.toUpperCase()}
          </span>
        </div>

        <div>
          <span className="nv-credit-card__meta-label">Valid Thru</span>
          <span className="nv-credit-card__meta-value">{expiry}</span>
        </div>

        <div className="nv-credit-card__network">{network}</div>
      </div>
    </div>
  )
}

export default CreditCardVisual
