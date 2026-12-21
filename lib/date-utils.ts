export function toIsoDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseIsoDate(iso?: string): Date | null {
  if (!iso) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function formatReadableDate(iso: string, includeRelative = false): string {
  const date = parseIsoDate(iso)
  if (!date) return ''
  const formatted = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  if (!includeRelative) return formatted

  const today = new Date()
  const todayIso = toIsoDateString(today)
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  const tomorrowIso = toIsoDateString(tomorrow)

  if (iso === todayIso) return `Today · ${formatted}`
  if (iso === tomorrowIso) return `Tomorrow · ${formatted}`
  return formatted
}
