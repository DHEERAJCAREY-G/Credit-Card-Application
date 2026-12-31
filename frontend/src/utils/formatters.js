/**
 * Formatting helpers localized for India:
 * - Currency: Indian Rupees (₹) using lakh/crore grouping (en-IN)
 * - Numbers: Indian numbering system (1,00,000 / 10,00,000 / 1,00,00,000)
 * - Dates: DD-MM-YYYY (with IST convention for timestamps)
 * - Card numbers: Masked synthetic digits only
 */

export function formatIndianNumber(value, options = {}) {
  const num = typeof value === 'string' ? Number(value) : value
  if (typeof num !== 'number' || Number.isNaN(num)) {
    return '0'
  }
  return new Intl.NumberFormat('en-IN', options).format(num)
}

export function formatCurrency(amount, options = {}) {
  const num = typeof amount === 'string' ? Number(amount) : amount
  if (typeof num !== 'number' || Number.isNaN(num)) {
    return '₹0'
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    ...options,
  }).format(num)
}

/**
 * Formats a Date, ISO YYYY-MM-DD string, or already formatted DD-MM-YYYY string
 * into consistent DD-MM-YYYY format.
 */
export function formatIndianDate(input) {
  if (!input) return ''
  if (typeof input === 'string' && /^\d{2}-\d{2}-\d{4}$/.test(input.trim())) {
    return input.trim()
  }

  let date
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const [year, month, day] = input.trim().split('-').map(Number)
    date = new Date(year, month - 1, day)
  } else {
    date = input instanceof Date ? input : new Date(input)
  }

  if (Number.isNaN(date.getTime())) {
    return String(input)
  }

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

export function getTodayIndianDate() {
  return formatIndianDate(new Date())
}

export function formatIndianTime(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date)
  } catch {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  }
}

export function formatIndianMonthYear(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(date)
}

export function formatMaskedCardNumber(lastFour = '0000') {
  const safeDigits = String(lastFour).replace(/\D/g, '').slice(-4).padStart(4, '0')
  return `••••  ••••  ••••  ${safeDigits}`
}
