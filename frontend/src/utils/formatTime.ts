export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate)
  const now = Date.now()
  const diffSec = Math.max(0, Math.floor((now - date.getTime()) / 1000))

  if (diffSec < 60) return 'Baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}j`
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return `${diffDay}h`
  const diffWeek = Math.floor(diffDay / 7)
  if (diffWeek < 5) return `${diffWeek}mgg`

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  })
}

// Deterministic dark-gradient palette for text-only posts so the feed keeps Instagram's visual cadence
const TEXT_CARD_GRADIENTS = [
  'from-[#1c1324] via-[#13131a] to-[#0c1622]',
  'from-[#1e1218] via-[#151218] to-[#191522]',
  'from-[#0f1c20] via-[#10161c] to-[#171321]',
  'from-[#1f1712] via-[#161314] to-[#12151f]',
  'from-[#131926] via-[#121218] to-[#1d121d]',
]

export function getTextCardGradient(postId: number): string {
  return TEXT_CARD_GRADIENTS[Math.abs(postId) % TEXT_CARD_GRADIENTS.length]
}
