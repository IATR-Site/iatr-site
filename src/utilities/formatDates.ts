// Dates are stored as UTC timestamps (Payload saves "day only" dates at 12:00 UTC),
// so format in UTC to avoid showing the previous day in American time zones.
const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts })

const monthDayYear = fmt({ month: 'long', day: 'numeric', year: 'numeric' })
const monthDay = fmt({ month: 'long', day: 'numeric' })
const shortDate = fmt({ month: 'short', day: 'numeric', year: 'numeric' })
const monthYear = fmt({ month: 'long', year: 'numeric' })

const parts = (d: Date) => ({ y: d.getUTCFullYear(), m: d.getUTCMonth(), day: d.getUTCDate() })

/** "September 21–24, 2027", "Sept 30 – October 2, 2027", "December 30, 2026 – January 2, 2027". */
export const formatDateRange = (start?: string | null, end?: string | null): string => {
  if (!start) return ''
  const s = new Date(start)
  if (!end) return monthDayYear.format(s)
  const e = new Date(end)
  const a = parts(s)
  const b = parts(e)
  if (a.y === b.y && a.m === b.m && a.day === b.day) return monthDayYear.format(s)
  if (a.y === b.y && a.m === b.m) return `${monthDay.format(s)}–${b.day}, ${a.y}`
  if (a.y === b.y) return `${monthDay.format(s)} – ${monthDayYear.format(e)}`
  return `${monthDayYear.format(s)} – ${monthDayYear.format(e)}`
}

export const formatShortDate = (date?: string | null) => (date ? shortDate.format(new Date(date)) : '')

export const formatMonthYear = (date?: string | null) => (date ? monthYear.format(new Date(date)) : '')

/** Month abbreviation + day for date "tiles": { month: 'SEP', day: '21' }. */
export const dateTile = (date?: string | null) => {
  if (!date) return null
  const d = new Date(date)
  return {
    month: fmt({ month: 'short' }).format(d).toUpperCase(),
    day: String(d.getUTCDate()),
    year: String(d.getUTCFullYear()),
  }
}
