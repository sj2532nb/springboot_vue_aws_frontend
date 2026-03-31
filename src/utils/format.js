export const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  const now = new Date()

  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  const sameYear = date.getFullYear() === now.getFullYear()

  const pad = (n) => String(n).padStart(2, '0')

  if (sameDay) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }
  if (sameYear) {
    return `${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
  }
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
}

export const formatDateFull = (dateStr) => {
  const date = new Date(dateStr)

  const pad = (n) => String(n).padStart(2, '0')

  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
}
