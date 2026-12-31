import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  Check,
  Compass,
  EyeOff,
  FileText,
  Layers,
  Lock,
  Scale,
  ShieldCheck,
} from 'lucide-react'
import { CreditCardVisual } from '../components/cards'
import { Badge, Button, Card } from '../components/common'
import {
  APPLICATION_STEPS,
  CARD_PRODUCTS,
  DOCUMENT_REVIEW_INFO,
  LANDING_BENEFITS,
  ROUTES,
  TRUST_PILLARS,
} from '../utils/constants'
import './LandingPage.css'

const ICON_MAP = {
  Activity,
  Compass,
  EyeOff,
  Layers,
  Lock,
  Scale,
  ShieldCheck,
}

const KEY_METRICS = [
  { value: '$40,000', label: 'Maximum Platinum credit limit' },
  { value: '3 tiers', label: 'Platinum, Gold & Visa options' },
  { value: '4 steps', label: 'Guided digital application' },
  { value: 'No auto-reject', label: 'Fair document review at score 50' },
]

function getStackPosition(index, activeIndex, total) {
  const offset = (index - activeIndex + total) % total
  if (offset === 0) return 'front'
  if (offset === 1) return 'mid'
  return 'back'
}

/**
 * NIVORA public landing page (route: /).
 */
function LandingPage() {
  const [activeCardIndex, setActiveCardIndex] = useState(0)

  return (
    <>
      {/* Hero Section */}
      <section className="nv-hero">
        <div className="nv-container nv-hero__grid">
          <div>
            <div className="nv-hero__eyebrow">
              <Badge tone="accent" dot>
                Intelligent Credit. Elevated Banking.
              </Badge>
            </div>

            <h1 className="nv-hero__title">
              Credit built around{' '}
              <span className="nv-hero__title-accent">clarity</span>, not guesswork.
            </h1>

            <p className="nv-hero__subtitle">
              Apply for your NIVORA credit card through a refined digital experience.
              Track every milestone live, understand how your score maps to Platinum,
              Gold, or Visa limits, and set up your card safely in minutes.
            </p>

            <div className="nv-hero__cta-group">
              <Button
                to={ROUTES.APPLY}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight size={18} aria-hidden="true" />}
              >
                Apply for a credit card
              </Button>
              <Button to={ROUTES.LOGIN} variant="secondary" size="lg">
                Sign in to dashboard
              </Button>
            </div>

            <ul className="nv-hero__assurances" aria-label="Platform assurances">
              <li className="nv-hero__assurance-item">
                <ShieldCheck size={16} className="nv-hero__assurance-icon" aria-hidden="true" />
                <span>Bank-grade masked card display</span>
              </li>
              <li className="nv-hero__assurance-item">
                <Lock size={16} className="nv-hero__assurance-icon" aria-hidden="true" />
                <span>Private first-time PIN setup</span>
              </li>
              <li className="nv-hero__assurance-item">
                <FileText size={16} className="nv-hero__assurance-icon" aria-hidden="true" />
                <span>Fair document review path</span>
              </li>
            </ul>
          </div>

          <div className="nv-hero__visual">
            <div className="nv-card-stage" aria-live="polite">
              <div className="nv-card-stage__glow" aria-hidden="true" />
              {CARD_PRODUCTS.map((product, index) => {
                const position = getStackPosition(index, activeCardIndex, CARD_PRODUCTS.length)
                return (
                  <div
                    key={product.id}
                    className={`nv-card-stage__slot nv-card-stage__slot--${position}`}
                    onClick={() => setActiveCardIndex(index)}
                  >
                    <CreditCardVisual
                      variant={product.accent}
                      tierLabel={product.tier}
                      lastFour={product.sampleLastFour}
                      limitLabel={product.limitDisplay}
                      network={product.network}
                      expiry="09/29"
                    />
                  </div>
                )
              })}
            </div>

            <div className="nv-card-switcher" role="tablist" aria-label="Preview credit card tiers">
              {CARD_PRODUCTS.map((product, index) => {
                const isActive = index === activeCardIndex
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`nv-card-switcher__btn ${isActive ? 'nv-card-switcher__btn--active' : ''}`}
                    onClick={() => setActiveCardIndex(index)}
                  >
                    {product.tier}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics Band */}
      <section className="nv-metrics" aria-label="Platform highlights">
        <div className="nv-container nv-metrics__grid">
          {KEY_METRICS.map((metric) => (
            <div key={metric.label} className="nv-metric">
              <span className="nv-metric__value tabular-nums">{metric.value}</span>
              <span className="nv-metric__label">{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Platform Benefits */}
      <section id="benefits" className="nv-section">
        <div className="nv-container">
          <div className="nv-section-header">
            <span className="nv-eyebrow">Why NIVORA</span>
            <h2 className="nv-section-title">Designed for modern, transparent lending</h2>
            <p className="nv-section-subtitle">
              From your first eligibility check to secure PIN activation, every screen is
              structured to keep you informed and in control.
            </p>
          </div>

          <div className="nv-benefits__grid">
            {LANDING_BENEFITS.map((benefit) => {
              const Icon = ICON_MAP[benefit.icon] || ShieldCheck
              return (
                <Card key={benefit.id} padding="md" interactive className="nv-benefit-card">
                  <span className="nv-icon-box" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3 className="nv-benefit-card__title">{benefit.title}</h3>
                  <p className="nv-benefit-card__desc">{benefit.description}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="nv-section nv-section--tinted">
        <div className="nv-container">
          <div className="nv-section-header">
            <span className="nv-eyebrow">How it works</span>
            <h2 className="nv-section-title">From application to active card in four steps</h2>
            <p className="nv-section-subtitle">
              A straightforward workflow built to eliminate unnecessary back-and-forth
              and keep your application status easy to follow.
            </p>
          </div>

          <div className="nv-steps__grid">
            {APPLICATION_STEPS.map((item) => (
              <div key={item.step} className="nv-step">
                <span className="nv-step__number tabular-nums">STEP {item.step}</span>
                <h3 className="nv-step__title">{item.title}</h3>
                <p className="nv-step__desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credit Card Product Highlights */}
      <section id="cards" className="nv-section">
        <div className="nv-container">
          <div className="nv-section-header nv-section-header--center">
            <span className="nv-eyebrow">Card portfolio</span>
            <h2 className="nv-section-title">Tailored cards for every financial profile</h2>
            <p className="nv-section-subtitle">
              Final credit scoring and approvals are always evaluated by the backend
              service. Here is how score tiers map to NIVORA card outcomes.
            </p>
          </div>

          <div className="nv-products__grid">
            {CARD_PRODUCTS.map((product) => (
              <Card
                key={product.id}
                padding="md"
                interactive
                highlighted={product.featured}
                className="nv-product-card"
              >
                <div className="nv-product-card__visual">
                  <CreditCardVisual
                    variant={product.accent}
                    tierLabel={product.tier}
                    lastFour={product.sampleLastFour}
                    network={product.network}
                    expiry="09/29"
                    compact
                  />
                </div>

                <div>
                  <div className="nv-product-card__top">
                    <h3 className="nv-product-card__name">{product.name}</h3>
                    <Badge tone={product.featured ? 'accent' : 'neutral'}>
                      {product.scoreLabel}
                    </Badge>
                  </div>
                  <p className="nv-product-card__tagline">{product.tagline}</p>
                </div>

                <div className="nv-product-card__limit-box">
                  <span className="nv-product-card__limit-label">Credit Limit</span>
                  <span className="nv-product-card__limit-value tabular-nums">
                    {product.limitDisplay}
                  </span>
                </div>

                <p className="nv-product-card__criteria">{product.eligibilityNote}</p>

                <ul className="nv-product-card__features">
                  {product.benefits.map((benefit) => (
                    <li key={benefit} className="nv-product-card__feature">
                      <Check size={16} className="nv-product-card__check" aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  to={ROUTES.APPLY}
                  variant={product.featured ? 'primary' : 'outline'}
                  fullWidth
                  rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                >
                  Apply for {product.tier}
                </Button>
              </Card>
            ))}
          </div>

          {/* Score 50 Additional Document Review notice */}
          <div className="nv-review-note" role="note" aria-label="Additional document review policy">
            <span className="nv-review-note__icon" aria-hidden="true">
              <FileText size={20} />
            </span>
            <div className="nv-review-note__body">
              <div className="nv-review-note__header">
                <h3 className="nv-review-note__title">{DOCUMENT_REVIEW_INFO.title}</h3>
                <Badge tone="warning">{DOCUMENT_REVIEW_INFO.scoreLabel}</Badge>
              </div>
              <p className="nv-review-note__text">{DOCUMENT_REVIEW_INFO.description}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Trust */}
      <section id="security" className="nv-section nv-section--tinted">
        <div className="nv-container nv-security__grid">
          <div>
            <span className="nv-eyebrow">Security &amp; trust</span>
            <h2 className="nv-section-title">Protection engineered into every interaction</h2>
            <p className="nv-section-subtitle">
              Financial data deserves restraint and rigor. NIVORA never exposes plaintext
              card numbers, passwords, or PIN values in the browser interface.
            </p>
          </div>

          <div className="nv-security__pillars">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = ICON_MAP[pillar.icon] || Lock
              return (
                <Card key={pillar.id} padding="md" className="nv-pillar">
                  <span className="nv-icon-box" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="nv-pillar__title">{pillar.title}</h3>
                    <p className="nv-pillar__desc">{pillar.description}</p>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="nv-section">
        <div className="nv-container">
          <div className="nv-cta-banner">
            <div className="nv-cta-banner__copy">
              <h2 className="nv-cta-banner__title">Ready to elevate your credit experience?</h2>
              <p className="nv-cta-banner__desc">
                Start your NIVORA credit card application today and track your eligibility
                outcome with full transparency.
              </p>
            </div>
            <div className="nv-cta-banner__actions">
              <Button
                to={ROUTES.APPLY}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight size={18} aria-hidden="true" />}
              >
                Start application
              </Button>
              <Button to={ROUTES.SIGNUP} variant="secondary" size="lg">
                Create account
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default LandingPage
