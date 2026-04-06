'use client'

import { useState, useCallback } from 'react'


import { Platform, PlatformData } from '@/types'

// Mock implementation of fetchPlatformData to resolve module error
const fetchPlatformData = async (platform: Platform, identifier: string): Promise<{ success: boolean; data?: PlatformData; error?: string }> => {
  try {
    const response = await fetch(`/api/stats?platform=${platform}&username=${identifier}`)
    return await response.json()
  } catch (err) {
    return { success: false, error: 'Failed to fetch data' }
  }
}

import { InputSection } from '@/components/InputSection'
import { PlatformCard } from '@/components/PlatformCard'
import { PlatformSkeleton } from '@/components/PlatformSkeleton'
import { ErrorCard } from '@/components/ErrorCard'
import { SummaryBar } from '@/components/SummaryBar'

interface PlatformState {
  data: PlatformData | null
  loading: boolean
  error: string | null
  username: string
}

const initialState: PlatformState = { data: null, loading: false, error: null, username: '' }

export default function HomePage() {
  const [youtube, setYoutube] = useState<PlatformState>(initialState)
  const [tiktok, setTiktok] = useState<PlatformState>(initialState)
  const [instagram, setInstagram] = useState<PlatformState>(initialState)
  const [hasSearched, setHasSearched] = useState(false)

  const loadPlatform = useCallback(async (
    platform: Platform,
    identifier: string,
    setter: React.Dispatch<React.SetStateAction<PlatformState>>
  ) => {
    if (!identifier) {
      setter(initialState)
      return
    }

    setter(prev => ({ ...prev, loading: true, error: null, username: identifier }))

    try {
      const result = await fetchPlatformData(platform, identifier)
      if (result.success && result.data) {
        setter({ data: result.data, loading: false, error: null, username: identifier })
      } else {
        setter({ data: null, loading: false, error: result.error || 'Unknown error', username: identifier })
      }
    } catch {
      setter({ data: null, loading: false, error: 'Network error. Please try again.', username: identifier })
    }
  }, [])

  const handleSearch = useCallback((ytUser: string, ttUser: string, igUser: string) => {
    setHasSearched(true)
    loadPlatform('youtube', ytUser, setYoutube)
    loadPlatform('tiktok', ttUser, setTiktok)
    loadPlatform('instagram', igUser, setInstagram)
  }, [loadPlatform])

  const handleRefresh = useCallback((platform: Platform) => {
    if (platform === 'youtube' && youtube.username) loadPlatform('youtube', youtube.username, setYoutube)
    if (platform === 'tiktok' && tiktok.username) loadPlatform('tiktok', tiktok.username, setTiktok)
    if (platform === 'instagram' && instagram.username) loadPlatform('instagram', instagram.username, setInstagram)
  }, [youtube.username, tiktok.username, instagram.username, loadPlatform])

  const anyLoading = youtube.loading || tiktok.loading || instagram.loading

  const summaryPlatforms = [
    { platform: 'youtube' as Platform, data: youtube.data },
    { platform: 'tiktok' as Platform, data: tiktok.data },
    { platform: 'instagram' as Platform, data: instagram.data },
  ]

  return (
    <main className="min-h-screen relative z-10">
      {/* Ambient glow orbs */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-80 h-80 bg-purple-900/8 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Header */}
        <header className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
              </svg>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              Social<span className="text-blue-400">Scope</span>
            </h1>
            <span className="text-xs font-mono text-gray-600 border border-gray-800 rounded px-1.5 py-0.5 mt-0.5">v1.0</span>
          </div>
          <p className="text-gray-500 text-sm font-mono ml-11">
            Multi-platform views dashboard — YouTube · TikTok · Instagram
          </p>
        </header>

        {/* Input section */}
        <InputSection
          onSearch={handleSearch}
          loading={anyLoading}
          initialValues={{ youtube: youtube.username, tiktok: tiktok.username, instagram: instagram.username }}
        />

        {/* Summary bar */}
        <SummaryBar platforms={summaryPlatforms} />

        {/* Dashboard grid */}
        {hasSearched && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* YouTube */}
            <PlatformColumn
              platform="youtube"
              state={youtube}
              onRefresh={() => handleRefresh('youtube')}
              gradientClass="from-red-600 to-red-900"
            />
            {/* TikTok */}
            <PlatformColumn
              platform="tiktok"
              state={tiktok}
              onRefresh={() => handleRefresh('tiktok')}
              gradientClass="from-cyan-500 to-pink-600"
            />
            {/* Instagram */}
            <PlatformColumn
              platform="instagram"
              state={instagram}
              onRefresh={() => handleRefresh('instagram')}
              gradientClass="from-purple-600 via-pink-600 to-orange-400"
            />
          </div>
        )}

        {/* Empty state */}
        {!hasSearched && (
          <EmptyState />
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-gray-700 font-mono pt-4 pb-2">
          SocialScope — Data via YouTube Data API v3 · TikTok Scraper · Instagram Scraper (RapidAPI)
        </footer>
      </div>
    </main>
  )
}

function PlatformColumn({
  platform,
  state,
  onRefresh,
  gradientClass,
}: {
  platform: Platform
  state: PlatformState
  onRefresh: () => void
  gradientClass: string
}) {
  if (state.loading) return <PlatformSkeleton color={gradientClass} />
  if (!state.username) return <EmptyPlatformCard platform={platform} gradientClass={gradientClass} />
  if (state.error) return <ErrorCard platform={platform} error={state.error} onRetry={onRefresh} />
  if (state.data) return <PlatformCard platform={platform} data={state.data} onRefresh={onRefresh} loading={state.loading} />
  return null
}

function EmptyPlatformCard({ platform, gradientClass }: { platform: Platform; gradientClass: string }) {
  const labels: Record<Platform, string> = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram' }
  const hints: Record<Platform, string> = {
    youtube: 'Enter a channel name or @handle above',
    tiktok: 'Enter a TikTok username above',
    instagram: 'Enter an Instagram username above',
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden opacity-40">
      <div className={`h-1 w-full bg-gradient-to-r ${gradientClass}`} />
      <div className="p-10 flex flex-col items-center text-center gap-3">
        <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
          <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm font-bold">{labels[platform]}</p>
        <p className="text-gray-700 text-xs font-mono">{hints[platform]}</p>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6 text-center">
      {/* Animated grid of platform icons */}
      <div className="grid grid-cols-3 gap-4 mb-2">
        {[
          { color: 'from-red-600 to-red-900', label: 'YT' },
          { color: 'from-cyan-500 to-pink-600', label: 'TK' },
          { color: 'from-purple-600 to-pink-600', label: 'IG' },
        ].map(({ color, label }) => (
          <div key={label} className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center opacity-20`}>
            <span className="text-white font-bold font-mono text-sm">{label}</span>
          </div>
        ))}
      </div>
      <div>
        <p className="text-gray-400 text-lg font-bold">Enter usernames above to start</p>
        <p className="text-gray-600 text-sm font-mono mt-1">
          Fill in at least one platform to analyze your social media views
        </p>
      </div>
      {/* Feature pills */}
      <div className="flex flex-wrap gap-2 justify-center text-xs font-mono text-gray-600">
        {['Profile Info', 'Total Views', 'Top Content', 'Per-Video Stats', 'Live Refresh'].map(f => (
          <span key={f} className="border border-white/5 rounded-full px-3 py-1">{f}</span>
        ))}
      </div>
    </div>
  )
}
