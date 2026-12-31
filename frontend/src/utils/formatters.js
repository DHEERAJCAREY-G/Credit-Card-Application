/**
 * Formatting helpers for currency and masked sensitive values.
 */

export function formatCurrency(amount, options = {}) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return '$0'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    ...options,
  }).format(amount)
}

export function formatMaskedCardNumber(lastFour = '0000') {
  const safeDigits = String(lastFour).replace(/\D/g, '').slice(-4).padStart(4, '0')
  return `••••  ••••  ••••  ${safeDigits}`
}
