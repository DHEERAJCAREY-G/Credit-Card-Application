import { Check } from 'lucide-react'
import './StepProgress.css'

/**
 * Multi-step application progress indicator.
 * Previously completed steps are clickable so users can jump back cleanly.
 */
function StepProgress({ steps = [], currentStep = 1, onSelectStep }) {
  return (
    <nav aria-label="Application steps">
      <ol className="nv-stepper">
        {steps.map((step) => {
          const isCompleted = step.id < currentStep
          const isActive = step.id === currentStep
          const isClickable = isCompleted && typeof onSelectStep === 'function'

          const classes = [
            'nv-stepper__btn',
            isActive ? 'nv-stepper__btn--active' : '',
            isCompleted ? 'nv-stepper__btn--done' : '',
            isClickable ? 'nv-stepper__btn--clickable' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <li key={step.id} className="nv-stepper__item">
              <button
                type="button"
                className={classes}
                disabled={!isClickable && !isActive}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => isClickable && onSelectStep(step.id)}
              >
                <span className="nv-stepper__circle" aria-hidden="true">
                  {isCompleted ? <Check size={14} strokeWidth={3} /> : step.id}
                </span>
                <span className="nv-stepper__meta">
                  <span className="nv-stepper__kicker">Step {step.id}</span>
                  <span className="nv-stepper__label">{step.label}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default StepProgress
