'use client'

import { Platform } from '@/types'
import { PLATFORM_CONFIG } from '@/lib/api'
import { YouTubeIcon, TikTokIcon, InstagramIcon } from './Icons'

interface ErrorCardProps {
  platform: Platform
  error: string
  onRetry: () => void
}

function PlatformIcon({ platform }: { platform: Platform }) {
  if (platform === 'youtube') return <YouTubeIcon size={24} />
  if (platform === 'tiktok') return <TikTokIcon size={24} />
  return <InstagramIcon size={24} />
}

export function ErrorCard({ platform, error, onRetry }: ErrorCardProps) {
  const config = PLATFORM_CONFIG[platform]
  return (
    <div className={`glass-card rounded-2xl overflow-hidden border ${config.border}`}>
      <div className={`h-1 w-full bg-gradient-to-r ${config.gradient} opacity-50`} />
      <div className="p-8 flex flex-col items-center text-center gap-4">
        <div className={`${config.accent} opacity-40`}>
          <PlatformIcon platform={platform} />
        </div>
        <div>
          <p className="text-gray-400 text-sm font-mono">{config.label}</p>
          <p className="text-red-400 text-sm mt-2 leading-relaxed max-w-xs">{error}</p>
        </div>
        <button
          onClick={onRetry}
          className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider border ${config.border} ${config.badge} hover:opacity-80 transition-opacity`}
        >
          Retry
        </button>
      </div>
    </div>
  )
}
