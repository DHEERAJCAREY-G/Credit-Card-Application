import { Check, Circle } from 'lucide-react'
import { getPasswordStrength } from '../../utils/validators'
import './PasswordStrength.css'

/**
 * Live password strength meter and requirement checklist.
 */
function PasswordStrength({ password = '' }) {
  if (!password) return null

  const { score, label, tone, checks } = getPasswordStrength(password)
  const rules = [
    { key: 'length', label: '12+ characters', met: checks.length },
    { key: 'uppercase', label: 'Uppercase letter', met: checks.uppercase },
    { key: 'number', label: 'At least one number', met: checks.number },
    { key: 'special', label: 'Special character', met: checks.special },
  ]

  return (
    <div className="nv-pw-strength" aria-live="polite">
      <div className="nv-pw-strength__top">
        <span className="nv-pw-strength__label">Password strength</span>
        <span className={`nv-pw-strength__value nv-pw-strength__value--${tone}`}>
          {label}
        </span>
      </div>

      <div className="nv-pw-strength__bars" aria-hidden="true">
        {[1, 2, 3, 4].map((index) => (
          <span
            key={index}
            className={`nv-pw-strength__bar ${index <= score ? `nv-pw-strength__bar--${tone}` : ''}`}
          />
        ))}
      </div>

      <ul className="nv-pw-strength__rules">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`nv-pw-strength__rule ${rule.met ? 'nv-pw-strength__rule--met' : ''}`}
          >
            {rule.met ? (
              <Check size={12} aria-hidden="true" />
            ) : (
              <Circle size={8} aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default PasswordStrength
