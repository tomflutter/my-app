export type Platform = 'youtube' | 'tiktok' | 'instagram'

export interface ContentItem {
  id: string
  title: string
  views: number
  thumbnail: string
  url: string
  likes?: number
  comments?: number
  publishedAt?: string
}

export interface ApiResponse {
  success: boolean
  error?: string
  data?: {
    platform: Platform
    username: string
    displayName: string
    profileImage: string
    followers: number
    totalViews: number
    contents: ContentItem[]
    profileUrl: string
    verified: boolean
  }
}

export async function fetchPlatformData(platform: Platform, identifier: string): Promise<ApiResponse> {
  const params = new URLSearchParams({ platform, username: identifier })
  const res = await fetch(`/api/stats?${params.toString()}`)
  return res.json()
}

export function formatViews(num: number): string {
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

export function formatFollowers(num: number): string {
  return formatViews(num)
}

export function timeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`
  return date.toLocaleDateString()
}

export const PLATFORM_CONFIG = {
  youtube: {
    label: 'YouTube',
    color: '#FF0000',
    gradient: 'from-red-600 to-red-900',
    bgGlow: 'shadow-red-900/40',
    border: 'border-red-800/40',
    accent: 'text-red-400',
    badge: 'bg-red-950/50 text-red-400 border-red-800/40',
    placeholder: 'e.g. PewDiePie or @MrBeast',
    inputLabel: 'YouTube Channel',
    icon: 'YT',
  },
  tiktok: {
    label: 'TikTok',
    color: '#00f2ea',
    gradient: 'from-cyan-500 to-pink-600',
    bgGlow: 'shadow-cyan-900/30',
    border: 'border-cyan-800/40',
    accent: 'text-cyan-400',
    badge: 'bg-cyan-950/50 text-cyan-400 border-cyan-800/40',
    placeholder: 'e.g. charlidamelio',
    inputLabel: 'TikTok Username',
    icon: 'TK',
  },
  instagram: {
    label: 'Instagram',
    color: '#E1306C',
    gradient: 'from-purple-600 via-pink-600 to-orange-400',
    bgGlow: 'shadow-pink-900/30',
    border: 'border-pink-800/40',
    accent: 'text-pink-400',
    badge: 'bg-pink-950/50 text-pink-400 border-pink-800/40',
    placeholder: 'e.g. natgeo',
    inputLabel: 'Instagram Username',
    icon: 'IG',
  },
} as const
