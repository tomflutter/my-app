// 'use client'

// import { PlatformData, Platform } from '../types'
// import { formatViews, formatFollowers, timeAgo, PLATFORM_CONFIG } from '@/lib/api'
// import { YouTubeIcon, TikTokIcon, InstagramIcon } from './Icons'
// import Image from 'next/image'

// interface PlatformCardProps {
//   platform: Platform
//   data: PlatformData
//   onRefresh: () => void
//   loading: boolean
// }

// function PlatformIcon({ platform, size }: { platform: Platform; size?: number }) {
//   if (platform === 'youtube') return <YouTubeIcon size={size} />
//   if (platform === 'tiktok') return <TikTokIcon size={size} />
//   return <InstagramIcon size={size} />
// }

// // Proxy Instagram CDN images to avoid 403 hotlink block
// function proxyImg(url: string, platform: Platform): string {
//   if (!url) return ''
//   if (platform === 'instagram' && (url.includes('cdninstagram.com') || url.includes('fbcdn.net'))) {
//     return `/api/proxy-image?url=${encodeURIComponent(url)}`
//   }
//   return url
// }

// export function PlatformCard({ platform, data, onRefresh, loading }: PlatformCardProps) {
//   const config = PLATFORM_CONFIG[platform]
//   const glowClass = platform === 'youtube' ? 'glow-red' : platform === 'tiktok' ? 'glow-cyan' : 'glow-pink'

//   const sortedContents = [...data.contents].sort((a, b) => b.views - a.views)
//   const maxViews = sortedContents[0]?.views || 1

//   return (
//     <div className={`glass-card rounded-2xl overflow-hidden ${glowClass} transition-all duration-300 hover:scale-[1.005]`}>
//       <div className={`h-1 w-full bg-gradient-to-r ${config.gradient}`} />

//       <div className="p-5 space-y-5">
//         {/* Platform header */}
//         <div className="flex items-center justify-between">
//           <div className={`flex items-center gap-2 ${config.accent}`}>
//             <PlatformIcon platform={platform} size={18} />
//             <span className="text-sm font-bold tracking-wider uppercase font-mono">{config.label}</span>
//           </div>
//           <button
//             onClick={onRefresh}
//             disabled={loading}
//             className={`p-1.5 rounded-lg border ${config.border} ${config.badge} hover:opacity-80 transition-all disabled:opacity-40`}
//             title="Refresh data"
//           >
//             <svg
//               className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth={2}
//             >
//               <path d="M23 4v6h-6M1 20v-6h6" />
//               <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
//             </svg>
//           </button>
//         </div>

//         {/* Profile section */}
//         <div className="flex items-center gap-4">
//           <div className="relative flex-shrink-0">
//             {data.profileImage ? (
//               <div className={`w-16 h-16 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-[#0d1117] ${
//                 platform === 'youtube' ? 'ring-red-700' : platform === 'tiktok' ? 'ring-cyan-700' : 'ring-pink-700'
//               }`}>
//                 <Image
//                   src={proxyImg(data.profileImage, platform)}
//                   alt={data.displayName}
//                   width={64}
//                   height={64}
//                   className="object-cover w-full h-full"
//                   unoptimized
//                 />
//               </div>
//             ) : (
//               <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center text-white font-bold text-xl`}>
//                 {data.displayName.charAt(0).toUpperCase()}
//               </div>
//             )}
//             {data.verified && (
//               <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${
//                 platform === 'youtube' ? 'bg-red-500' : platform === 'tiktok' ? 'bg-cyan-500' : 'bg-pink-500'
//               } flex items-center justify-center`}>
//                 <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
//                   <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
//                 </svg>
//               </span>
//             )}
//           </div>
//           <div className="min-w-0">
//             <h3 className="text-white font-bold text-base truncate">{data.displayName}</h3>
//             <a
//               href={data.profileUrl}
//               target="_blank"
//               rel="noopener noreferrer"
//               className={`text-xs ${config.accent} hover:underline font-mono`}
//             >
//               @{data.username}
//             </a>
//           </div>
//         </div>

//         {/* Stats grid */}
//         <div className="grid grid-cols-2 gap-3">
//           <StatBox
//             label={platform === 'instagram' ? 'Total Likes' : 'Total Views'}
//             value={formatViews(data.totalViews)}
//             icon="👁"
//             platform={platform}
//           />
//           <StatBox
//             label="Followers"
//             value={formatFollowers(data.followers)}
//             icon="👥"
//             platform={platform}
//           />
//         </div>

//         <div className="border-t border-white/5" />

//         {/* Recent content */}
//         <div>
//           <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-3">Recent Content</p>
//           <div className="space-y-3">
//             {data.contents.length === 0 ? (
//               <p className="text-gray-600 text-sm text-center py-4">No public content found</p>
//             ) : (
//               data.contents.slice(0, 5).map((item, idx) => (
//                 <ContentItem
//                   key={item.id || idx}
//                   item={item}
//                   platform={platform}
//                   maxViews={maxViews}
//                 />
//               ))
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// function StatBox({ label, value, icon, platform }: {
//   label: string
//   value: string
//   icon: string
//   platform: Platform
// }) {
//   const config = PLATFORM_CONFIG[platform]
//   return (
//     <div className={`rounded-xl border ${config.border} p-3 space-y-1 bg-black/20`}>
//       <p className="text-gray-500 text-xs font-mono uppercase tracking-wider">{icon} {label}</p>
//       <p className={`text-xl font-bold count-animate ${config.accent} font-mono`}>{value}</p>
//     </div>
//   )
// }

// function ContentItem({ item, platform, maxViews }: {
//   item: { id: string; title: string; views: number; thumbnail: string; url: string; publishedAt?: string; likes?: number }
//   platform: Platform
//   maxViews: number
// }) {
//   const config = PLATFORM_CONFIG[platform]
//   const displayValue = platform === 'instagram' ? (item.likes ?? 0) : item.views
//   const barWidthPercent = maxViews > 0 ? Math.max((displayValue / maxViews) * 100, 2) : 2

//   return (
//     <a
//       href={item.url}
//       target="_blank"
//       rel="noopener noreferrer"
//       className="flex gap-3 items-start group hover:bg-white/3 rounded-lg p-1.5 -mx-1.5 transition-colors"
//     >
//       {/* Thumbnail */}
//       <div className="w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-900 relative">
//         {item.thumbnail ? (
//           <Image
//             src={proxyImg(item.thumbnail, platform)}
//             alt={item.title}
//             fill
//             className="object-cover"
//             unoptimized
//           />
//         ) : (
//           <div className={`w-full h-full bg-gradient-to-br ${config.gradient} opacity-40 flex items-center justify-center`}>
//             <span className="text-white text-xs font-mono">NO IMG</span>
//           </div>
//         )}
//       </div>

//       {/* Info */}
//       <div className="flex-1 min-w-0">
//         <p className="text-white text-xs leading-tight line-clamp-2 group-hover:text-gray-200 transition-colors mb-1.5">
//           {item.title}
//         </p>
//         <div className="flex items-center gap-2">
//           <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
//             <div
//               className={`h-full rounded-full bg-gradient-to-r ${config.gradient}`}
//               style={{ width: `${barWidthPercent}%` }}
//             />
//           </div>
//           <span className={`text-xs font-mono font-bold ${config.accent} flex-shrink-0`}>
//             {platform === 'instagram'
//               ? `${formatViews(item.likes ?? 0)} ♥`
//               : formatViews(item.views)}
//           </span>
//         </div>
//         {item.publishedAt && (
//           <p className="text-gray-600 text-xs font-mono mt-0.5">{timeAgo(item.publishedAt)}</p>
//         )}
//       </div>
//     </a>
//   )
// }

'use client'

import { PlatformData, Platform } from '@/types'
import { formatViews, formatFollowers, timeAgo, PLATFORM_CONFIG } from '@/lib/api'
import { YouTubeIcon, TikTokIcon, InstagramIcon } from './Icons'
import Image from 'next/image'

interface PlatformCardProps {
  platform: Platform
  data: PlatformData
  onRefresh: () => void
  loading: boolean
}

function PlatformIcon({ platform, size }: { platform: Platform; size?: number }) {
  if (platform === 'youtube') return <YouTubeIcon size={size} />
  if (platform === 'tiktok') return <TikTokIcon size={size} />
  return <InstagramIcon size={size} />
}

// Proxy CDN images to avoid 403 hotlink block
function proxyImg(url: string, platform: Platform): string {
  if (!url) return ''
  if (platform === 'instagram' && (url.includes('cdninstagram.com') || url.includes('fbcdn.net'))) {
    return `/api/proxy-image?url=${encodeURIComponent(url)}`
  }
  if (platform === 'youtube' && url.includes('ggpht.com')) {
    return `/api/proxy-image?url=${encodeURIComponent(url)}`
  }
  return url
}

export function PlatformCard({ platform, data, onRefresh, loading }: PlatformCardProps) {
  const config = PLATFORM_CONFIG[platform]
  const glowClass = platform === 'youtube' ? 'glow-red' : platform === 'tiktok' ? 'glow-cyan' : 'glow-pink'

  const sortedContents = [...data.contents].sort((a, b) => b.views - a.views)
  const maxViews = sortedContents[0]?.views || 1

  return (
    <div className={`glass-card rounded-2xl overflow-hidden ${glowClass} transition-all duration-300 hover:scale-[1.005]`}>
      <div className={`h-1 w-full bg-gradient-to-r ${config.gradient}`} />

      <div className="p-5 space-y-5">
        {/* Platform header */}
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-2 ${config.accent}`}>
            <PlatformIcon platform={platform} size={18} />
            <span className="text-sm font-bold tracking-wider uppercase font-mono">{config.label}</span>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            className={`p-1.5 rounded-lg border ${config.border} ${config.badge} hover:opacity-80 transition-all disabled:opacity-40`}
            title="Refresh data"
          >
            <svg
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </button>
        </div>

        {/* Profile section */}
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            {data.profileImage ? (
              <div className={`w-16 h-16 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-[#0d1117] ${
                platform === 'youtube' ? 'ring-red-700' : platform === 'tiktok' ? 'ring-cyan-700' : 'ring-pink-700'
              }`}>
                <Image
                  src={proxyImg(data.profileImage, platform)}
                  alt={data.displayName}
                  width={64}
                  height={64}
                  className="object-cover w-full h-full"
                  unoptimized
                />
              </div>
            ) : (
              <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center text-white font-bold text-xl`}>
                {data.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            {data.verified && (
              <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${
                platform === 'youtube' ? 'bg-red-500' : platform === 'tiktok' ? 'bg-cyan-500' : 'bg-pink-500'
              } flex items-center justify-center`}>
                <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              </span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-bold text-base truncate">{data.displayName}</h3>
            <a
              href={data.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-xs ${config.accent} hover:underline font-mono`}
            >
              @{data.username}
            </a>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatBox
            label={platform === 'instagram' ? 'Total Likes' : 'Total Views'}
            value={formatViews(data.totalViews)}
            icon="👁"
            platform={platform}
          />
          <StatBox
            label="Followers"
            value={formatFollowers(data.followers)}
            icon="👥"
            platform={platform}
          />
        </div>

        <div className="border-t border-white/5" />

        {/* Recent content */}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-3">Recent Content</p>
          <div className="space-y-3">
            {data.contents.length === 0 ? (
              <p className="text-gray-600 text-sm text-center py-4">No public content found</p>
            ) : (
              data.contents.slice(0, 5).map((item, idx) => (
                <ContentItem
                  key={item.id || idx}
                  item={item}
                  platform={platform}
                  maxViews={maxViews}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatBox({ label, value, icon, platform }: {
  label: string
  value: string
  icon: string
  platform: Platform
}) {
  const config = PLATFORM_CONFIG[platform]
  return (
    <div className={`rounded-xl border ${config.border} p-3 space-y-1 bg-black/20`}>
      <p className="text-gray-500 text-xs font-mono uppercase tracking-wider">{icon} {label}</p>
      <p className={`text-xl font-bold count-animate ${config.accent} font-mono`}>{value}</p>
    </div>
  )
}

function ContentItem({ item, platform, maxViews }: {
  item: { id: string; title: string; views: number; thumbnail: string; url: string; publishedAt?: string; likes?: number }
  platform: Platform
  maxViews: number
}) {
  const config = PLATFORM_CONFIG[platform]
  const displayValue = platform === 'instagram' ? (item.likes ?? 0) : item.views
  const barWidthPercent = maxViews > 0 ? Math.max((displayValue / maxViews) * 100, 2) : 2

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 items-start group hover:bg-white/3 rounded-lg p-1.5 -mx-1.5 transition-colors"
    >
      {/* Thumbnail */}
      <div className="w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-900 relative">
        {item.thumbnail ? (
          <Image
            src={proxyImg(item.thumbnail, platform)}
            alt={item.title}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${config.gradient} opacity-40 flex items-center justify-center`}>
            <span className="text-white text-xs font-mono">NO IMG</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-white text-xs leading-tight line-clamp-2 group-hover:text-gray-200 transition-colors mb-1.5">
          {item.title}
        </p>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${config.gradient}`}
              style={{ width: `${barWidthPercent}%` }}
            />
          </div>
          <span className={`text-xs font-mono font-bold ${config.accent} flex-shrink-0`}>
            {platform === 'instagram'
              ? `${formatViews(item.likes ?? 0)} ♥`
              : formatViews(item.views)}
          </span>
        </div>
        {item.publishedAt && (
          <p className="text-gray-600 text-xs font-mono mt-0.5">{timeAgo(item.publishedAt)}</p>
        )}
      </div>
    </a>
  )
}