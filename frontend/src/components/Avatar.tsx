import { useState } from 'react'

interface AvatarProps {
  src?: string | null
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  ring?: boolean
  className?: string
}

const SIZE_MAP = {
  xs: { outer: 'h-6 w-6', text: 'text-[10px]', pad: 'p-[1.5px]' },
  sm: { outer: 'h-8 w-8', text: 'text-xs', pad: 'p-[2px]' },
  md: { outer: 'h-11 w-11', text: 'text-sm', pad: 'p-[2px]' },
  lg: { outer: 'h-14 w-14', text: 'text-lg', pad: 'p-[2.5px]' },
  xl: { outer: 'h-24 w-24 sm:h-36 sm:w-36', text: 'text-3xl sm:text-5xl', pad: 'p-[3px]' },
}

export function Avatar({ src, name, size = 'sm', ring = false, className = '' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const initial = (name || '?').trim().charAt(0).toUpperCase()
  const cfg = SIZE_MAP[size]
  const showImage = Boolean(src && src.trim() && !imgFailed)

  const inner = showImage ? (
    <img
      src={src!}
      alt={name}
      onError={() => setImgFailed(true)}
      className="h-full w-full rounded-full object-cover"
    />
  ) : (
    <div
      className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#262626] to-[#171717] font-semibold text-[#F5F5F5] ${cfg.text}`}
    >
      {initial}
    </div>
  )

  if (!ring) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border border-[#262626] bg-[#121212] ${cfg.outer} ${className}`}
      >
        {inner}
      </div>
    )
  }

  return (
    <div className={`ig-ring relative shrink-0 rounded-full ${cfg.outer} ${cfg.pad} ${className}`}>
      <div className="h-full w-full overflow-hidden rounded-full bg-black p-[2px]">
        {inner}
      </div>
    </div>
  )
}
