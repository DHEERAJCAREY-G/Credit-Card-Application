import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './Input.css'

/**
 * Reusable accessible controlled input with optional icon, validation error,
 * helper hint, and built-in password visibility toggle.
 */
function Input({
  label,
  id,
  type = 'text',
  error,
  hint,
  required = false,
  leftIcon,
  showPasswordToggle = false,
  labelAction,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const [passwordVisible, setPasswordVisible] = useState(false)

  const isPassword = type === 'password'
  const hasToggle = isPassword && showPasswordToggle
  const resolvedType = hasToggle && passwordVisible ? 'text' : type

  const describedBy = [
    error ? errorId : null,
    hint && !error ? hintId : null,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`nv-field ${error ? 'nv-field--error' : ''} ${className}`}>
      {(label || labelAction) && (
        <div className="nv-field__label-row">
          {label && (
            <label htmlFor={inputId} className="nv-field__label">
              {label}
              {required && (
                <span className="nv-field__required" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {labelAction}
        </div>
      )}

      <div className="nv-field__control-wrap">
        {leftIcon && (
          <span className="nv-field__icon-left" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={[
            'nv-field__input',
            leftIcon ? 'nv-field__input--has-left' : '',
            hasToggle ? 'nv-field__input--has-right' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />

        {hasToggle && (
          <button
            type="button"
            className="nv-field__toggle-btn"
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((prev) => !prev)}
          >
            {passwordVisible ? (
              <EyeOff size={17} aria-hidden="true" />
            ) : (
              <Eye size={17} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p id={errorId} className="nv-field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="nv-field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export default Input
