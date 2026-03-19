export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const formatTime = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(safe / 60)
  const remaining = safe % 60
  return `${minutes.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`
}

export const formatHoursMinutes = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)

  if (hours === 0) {
    return `${minutes}m`
  }

  return `${hours}h ${minutes}m`
}

export const getDateKey = (timestamp = Date.now()): string => {
  const local = new Date(timestamp)
  const year = local.getFullYear()
  const month = `${local.getMonth() + 1}`.padStart(2, '0')
  const day = `${local.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const calculateStreak = (dailyStudySeconds: Record<string, number>): number => {
  let streak = 0
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  while (true) {
    const key = getDateKey(cursor.getTime())
    if ((dailyStudySeconds[key] ?? 0) <= 0) {
      break
    }
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

