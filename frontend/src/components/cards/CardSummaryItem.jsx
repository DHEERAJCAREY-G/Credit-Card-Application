import { useState } from 'react'
import { ChevronDown, ChevronUp, KeyRound, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card } from '../common'
import { formatCurrency, formatMaskedCardNumber } from '../../utils/formatters'
import InteractiveCreditCard from './InteractiveCreditCard'
import './CardSummaryItem.css'

/**
 * Displays an approved credit card summary with masked details, credit limit,
 * available credit utilization bar, safe details toggle, and PIN setup entry.
 */
function CardSummaryItem({ card, holderName = 'CARDHOLDER' }) {
  const [detailsOpen, setDetailsOpen] = useState(false)

  const usedAmount = Math.max(0, card.creditLimit - card.availableCredit)
  const utilizationPct =
    card.creditLimit > 0 ? Math.min(100, Math.round((usedAmount / card.creditLimit) * 100)) : 0

  return (
    <Card padding="lg" className="nv-card-item">
      <div className="nv-card-item__visual">
        <InteractiveCreditCard
          variant={card.variant}
          tierLabel={card.tier}
          holderName={holderName}
          lastFour={card.lastFour}
          expiry={card.expiry}
          network={card.network}
          compact
        />
      </div>

      <div className="nv-card-item__body">
        <div className="nv-card-item__header">
          <div>
            <h2 className="nv-card-item__title">{card.name}</h2>
            <p className="nv-card-item__masked">{formatMaskedCardNumber(card.lastFour)}</p>
          </div>
          <div className="nv-card-item__badges">
            <Badge tone="neutral">{card.category}</Badge>
            <Badge tone="success" dot>
              {card.status}
            </Badge>
            <Badge tone={card.pinConfigured ? 'accent' : 'warning'}>
              {card.pinConfigured ? 'PIN Configured (Demo)' : 'PIN Setup Required'}
            </Badge>
          </div>
        </div>

        <div className="nv-card-item__metrics">
          <div>
            <span className="nv-card-item__metric-label">Credit Limit</span>
            <span className="nv-card-item__metric-value tabular-nums">
              {formatCurrency(card.creditLimit)}
            </span>
          </div>
          <div>
            <span className="nv-card-item__metric-label">Available Credit</span>
            <span className="nv-card-item__metric-value tabular-nums">
              {formatCurrency(card.availableCredit)}
            </span>
          </div>
          <div>
            <span className="nv-card-item__metric-label">Limit used</span>
            <span className="nv-card-item__metric-value tabular-nums">{utilizationPct}%</span>
          </div>
        </div>

        <div className="nv-util-bar">
          <div className="nv-util-bar__labels">
            <span>Amount used (demo): {formatCurrency(usedAmount)}</span>
            <span>{utilizationPct}% of limit</span>
          </div>
          <div
            className="nv-util-bar__track"
            role="progressbar"
            aria-valuenow={utilizationPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Limit used ${utilizationPct} percent`}
          >
            <div className="nv-util-bar__fill" style={{ width: `${utilizationPct}%` }} />
          </div>
        </div>

        {detailsOpen && (
          <div className="nv-card-item__details-panel">
            <div>
              <span className="nv-card-item__metric-label">Network</span>
              <span>{card.network}</span>
            </div>
            <div>
              <span className="nv-card-item__metric-label">Issued on</span>
              <span>{card.issuedDate}</span>
            </div>
            <div>
              <span className="nv-card-item__metric-label">Bill date</span>
              <span>{card.billingCycle}</span>
            </div>
            <div>
              <span className="nv-card-item__metric-label">Rewards</span>
              <span>{card.rewardTier}</span>
            </div>
            <div>
              <span className="nv-card-item__metric-label">Application number</span>
              <span>{card.applicationId}</span>
            </div>
            <div>
              <span className="nv-card-item__metric-label">Safety note</span>
              <span>
                <ShieldCheck
                  size={12}
                  style={{ display: 'inline', verticalAlign: '-2px', marginRight: '3px' }}
                  aria-hidden="true"
                />
                Card number &amp; CVV hidden
              </span>
            </div>
          </div>
        )}

        <div className="nv-card-item__actions">
          <Button
            to={`/cards/${card.id}/setup-pin`}
            variant={card.pinConfigured ? 'secondary' : 'primary'}
            size="sm"
            leftIcon={<KeyRound size={15} aria-hidden="true" />}
          >
            {card.pinConfigured ? 'Reset demo PIN' : 'Set up PIN'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            rightIcon={
              detailsOpen ? (
                <ChevronUp size={15} aria-hidden="true" />
              ) : (
                <ChevronDown size={15} aria-hidden="true" />
              )
            }
            onClick={() => setDetailsOpen((prev) => !prev)}
          >
            {detailsOpen ? 'Hide details' : 'Card details'}
          </Button>
          {card.applicationId && (
            <Button to={`/applications/${card.applicationId}`} variant="ghost" size="sm">
              Track application
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

export default CardSummaryItem
