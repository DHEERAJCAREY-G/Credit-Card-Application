import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import './Input.css'

/**
 * Reusable accessible select control sharing Input visual tokens.
 */
function Select({
  label,
  id,
  options = [],
  placeholder = 'Select an option',
  error,
  hint,
  required = false,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const selectId = id || generatedId
  const errorId = `${selectId}-error`
  const hintId = `${selectId}-hint`

  const describedBy = [
    error ? errorId : null,
    hint && !error ? hintId : null,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`nv-field ${error ? 'nv-field--error' : ''} ${className}`}>
      {label && (
        <label htmlFor={selectId} className="nv-field__label">
          {label}
          {required && (
            <span className="nv-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="nv-field__control-wrap">
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="nv-field__select"
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="nv-field__chevron" aria-hidden="true" />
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

export default Select
