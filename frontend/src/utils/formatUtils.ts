/**
 * Shared formatting utilities used across all systems
 */

// Currency formatting
export const formatCurrency = (
  amount: number,
  currency: string = 'AED',
  locale: string = 'en-US'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace(/AED[\s\u00a0]?/, '⃃')
}

export const formatCurrencyDetailed = (
  amount: number,
  currency: string = 'AED',
  locale: string = 'en-US'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace(/AED[\s\u00a0]?/, '⃃')
}

// Number formatting
export const formatNumber = (num: number, precision: number = 1): string => {
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(precision)}B`
  }
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(precision)}M`
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(precision)}K`
  }
  return num.toString()
}

export const formatNumberWithCommas = (num: number): string => {
  return num.toLocaleString('en-US')
}

export const formatPercentage = (num: number, decimals: number = 1): string => {
  return `${num.toFixed(decimals)}%`
}

// Date formatting
export const formatDate = (
  dateString: string | Date,
  options?: Intl.DateTimeFormatOptions
): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }
  
  return date.toLocaleDateString('en-US', options || defaultOptions)
}

export const formatDateTime = (
  dateString: string | Date,
  options?: Intl.DateTimeFormatOptions
): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  
  return date.toLocaleString('en-US', options || defaultOptions)
}

export const formatTimeAgo = (dateString: string | Date): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return 'just now'
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours}h ago`
  }
  
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) {
    return `${diffInDays}d ago`
  }
  
  const diffInWeeks = Math.floor(diffInDays / 7)
  if (diffInWeeks < 4) {
    return `${diffInWeeks}w ago`
  }
  
  const diffInMonths = Math.floor(diffInDays / 30)
  if (diffInMonths < 12) {
    return `${diffInMonths}mo ago`
  }
  
  const diffInYears = Math.floor(diffInDays / 365)
  return `${diffInYears}y ago`
}

export const formatRelativeTime = (dateString: string | Date): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString
  const now = new Date()
  const diffInMs = date.getTime() - now.getTime()
  const diffInSeconds = Math.floor(Math.abs(diffInMs) / 1000)
  
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  
  if (diffInSeconds < 60) {
    return rtf.format(Math.sign(diffInMs) * diffInSeconds, 'second')
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return rtf.format(Math.sign(diffInMs) * diffInMinutes, 'minute')
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return rtf.format(Math.sign(diffInMs) * diffInHours, 'hour')
  }
  
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) {
    return rtf.format(Math.sign(diffInMs) * diffInDays, 'day')
  }
  
  const diffInMonths = Math.floor(diffInDays / 30)
  if (diffInMonths < 12) {
    return rtf.format(Math.sign(diffInMs) * diffInMonths, 'month')
  }
  
  const diffInYears = Math.floor(diffInDays / 365)
  return rtf.format(Math.sign(diffInMs) * diffInYears, 'year')
}

// Duration formatting
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`
  }
  
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    const remainingSeconds = seconds % 60
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (hours < 24) {
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`
  }
  
  const days = Math.floor(hours / 24)
  const remainingHours = hours % 24
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`
}

// Text formatting
export const formatTitle = (text: string): string => {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export const formatSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}

export const formatInitials = (name: string): string => {
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// File size formatting
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

// Status formatting
export const formatStatusText = (status: string): string => {
  return status
    .split(/[_-]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

// API response formatting helpers
export const formatApiError = (error: any): string => {
  if (typeof error === 'string') return error
  if (error?.message) return error.message
  if (error?.error) return error.error
  if (error?.detail) return error.detail
  return 'An unexpected error occurred'
}

export const formatValidationErrors = (errors: Record<string, string[]>): string[] => {
  const formattedErrors: string[] = []
  
  Object.entries(errors).forEach(([field, fieldErrors]) => {
    fieldErrors.forEach(error => {
      formattedErrors.push(`${formatTitle(field)}: ${error}`)
    })
  })
  
  return formattedErrors
}

// Color utilities for status/priority formatting
export const getStatusColorClass = (status: string): string => {
  const normalizedStatus = status.toLowerCase().replace(/[_-]/g, ' ')

  switch (normalizedStatus) {
    case 'active':
    case 'success':
    case 'completed':
    case 'approved':
    case 'healthy':
      return 'text-chart-3'
    case 'pending':
    case 'processing':
    case 'warning':
    case 'under review':
      return 'text-chart-5'
    case 'failed':
    case 'error':
    case 'rejected':
    case 'cancelled':
    case 'critical':
      return 'text-destructive'
    case 'info':
    case 'draft':
    case 'created':
    case 'sent':
      return 'text-primary'
    case 'paused':
    case 'suspended':
      return 'text-chart-4'
    default:
      return 'text-muted-foreground'
  }
}

export const getPriorityColorClass = (priority: string): string => {
  switch (priority.toLowerCase()) {
    case 'critical':
      return 'text-destructive'
    case 'high':
      return 'text-chart-4'
    case 'medium':
      return 'text-chart-5'
    case 'low':
      return 'text-chart-3'
    default:
      return 'text-muted-foreground'
  }
}

// Unicode normalization — convert fancy math/styled Unicode back to plain ASCII
export const normalizeFancyUnicode = (text: string): string => {
  const ranges: [number, number, number][] = [
    [0x1D400, 26, 65], [0x1D41A, 26, 97],
    [0x1D434, 26, 65], [0x1D44E, 26, 97],
    [0x1D468, 26, 65], [0x1D482, 26, 97],
    [0x1D49C, 26, 65], [0x1D4B6, 26, 97],
    [0x1D4D0, 26, 65], [0x1D4EA, 26, 97],
    [0x1D504, 26, 65], [0x1D51E, 26, 97],
    [0x1D538, 26, 65], [0x1D552, 26, 97],
    [0x1D56C, 26, 65], [0x1D586, 26, 97],
    [0x1D5A0, 26, 65], [0x1D5BA, 26, 97],
    [0x1D5D4, 26, 65], [0x1D5EE, 26, 97],
    [0x1D608, 26, 65], [0x1D622, 26, 97],
    [0x1D63C, 26, 65], [0x1D656, 26, 97],
    [0x1D670, 26, 65], [0x1D68A, 26, 97],
    [0x1D7CE, 10, 48], [0x1D7D8, 10, 48],
    [0x1D7E2, 10, 48], [0x1D7EC, 10, 48],
    [0x1D7F6, 10, 48],
    [0xFF21, 26, 65], [0xFF41, 26, 97], [0xFF10, 10, 48],
  ]
  let result = ''
  for (const char of text) {
    const cp = char.codePointAt(0)!
    let replaced = false
    for (const [start, len, base] of ranges) {
      if (cp >= start && cp < start + len) {
        result += String.fromCharCode(base + (cp - start))
        replaced = true
        break
      }
    }
    if (!replaced) result += char
  }
  return result
}

// URL and link formatting
export const formatUrl = (url: string): string => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `https://${url}`
  }
  return url
}

export const extractDomain = (url: string): string => {
  try {
    const domain = new URL(formatUrl(url)).hostname
    return domain.startsWith('www.') ? domain.slice(4) : domain
  } catch (error) {
    console.error('Domain extraction failed for URL:', url, error)
    return url
  }
}