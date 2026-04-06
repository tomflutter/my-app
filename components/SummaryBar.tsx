'use client'

import { PlatformData } from '@/types'
import { formatViews } from '@/lib/api'

interface SummaryBarProps {
  platforms: Array<{ platform: 'youtube' | 'tiktok' | 'instagram'; data: PlatformData | null }>
}

export function SummaryBar({ platforms }: SummaryBarProps) {
  const loaded = platforms.filter(p => p.data !== null)
  if (loaded.length === 0) return null

  const totalViews = loaded.reduce((sum, p) => sum + (p.data?.totalViews || 0), 0)
  const totalFollowers = loaded.reduce((sum, p) => sum + (p.data?.followers || 0), 0)
  const totalContent = loaded.reduce((sum, p) => sum + (p.data?.contents.length || 0), 0)

  return (
    <div className="glass-card rounded-2xl p-4 border border-white/5">
      <div className="flex items-center gap-6 flex-wrap">
        <div>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Platforms Loaded</p>
          <p className="text-white font-bold text-xl font-mono">{loaded.length}<span className="text-gray-600 text-sm"> / 3</span></p>
        </div>
        <div className="w-px h-10 bg-white/5" />
        <div>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Combined Views</p>
          <p className="text-white font-bold text-xl font-mono">{formatViews(totalViews)}</p>
        </div>
        <div className="w-px h-10 bg-white/5" />
        <div>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Combined Followers</p>
          <p className="text-white font-bold text-xl font-mono">{formatViews(totalFollowers)}</p>
        </div>
        <div className="w-px h-10 bg-white/5" />
        <div>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Content Analyzed</p>
          <p className="text-white font-bold text-xl font-mono">{totalContent}</p>
        </div>
        {/* Platform breakdown */}
        <div className="ml-auto flex gap-2 flex-wrap">
          {loaded.map(({ platform, data }) => (
            <div key={platform} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/4 border border-white/5">
              <div className={`w-1.5 h-1.5 rounded-full ${
                platform === 'youtube' ? 'bg-red-500' : platform === 'tiktok' ? 'bg-cyan-400' : 'bg-pink-500'
              }`} />
              <span className="text-white text-xs font-mono">{data?.displayName?.slice(0, 16) || platform}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
