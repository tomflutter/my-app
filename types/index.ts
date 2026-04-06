export type Platform = 'youtube' | 'tiktok' | 'instagram'

export interface ContentItem {
  id: string
  title: string
  views: number
  thumbnail: string
  url: string
  publishedAt?: string
  likes?: number
  comments?: number
}

export interface PlatformData {
  platform: Platform
  username: string
  displayName: string
  profileImage: string
  followers: number
  totalViews: number
  contents: ContentItem[]
  profileUrl: string
  verified?: boolean
}

export interface ApiResponse {
  success: boolean
  data?: PlatformData
  error?: string
}

export interface DashboardState {
  youtube: { username: string; data: PlatformData | null; loading: boolean; error: string | null }
  tiktok: { username: string; data: PlatformData | null; loading: boolean; error: string | null }
  instagram: { username: string; data: PlatformData | null; loading: boolean; error: string | null }
}
