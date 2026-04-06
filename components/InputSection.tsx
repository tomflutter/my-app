'use client'

import { useState } from 'react'
import { YouTubeIcon, TikTokIcon, InstagramIcon } from './Icons'

interface InputSectionProps {
  onSearch: (youtube: string, tiktok: string, instagram: string) => void
  loading: boolean
  initialValues?: { youtube: string; tiktok: string; instagram: string }
}

export function InputSection({ onSearch, loading, initialValues }: InputSectionProps) {
  const [youtube, setYoutube] = useState(initialValues?.youtube || '')
  const [tiktok, setTiktok] = useState(initialValues?.tiktok || '')
  const [instagram, setInstagram] = useState(initialValues?.instagram || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!youtube.trim() && !tiktok.trim() && !instagram.trim()) return
    onSearch(youtube.trim(), tiktok.trim(), instagram.trim())
  }

  const canSearch = youtube.trim() || tiktok.trim() || instagram.trim()

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* YouTube */}
        <InputField
          platform="youtube"
          label="YouTube Channel"
          placeholder="e.g. @MrBeast"
          value={youtube}
          onChange={setYoutube}
          icon={<YouTubeIcon size={16} />}
          accentColor="red"
        />
        {/* TikTok */}
        <InputField
          platform="tiktok"
          label="TikTok Username"
          placeholder="e.g. charlidamelio"
          value={tiktok}
          onChange={setTiktok}
          icon={<TikTokIcon size={16} />}
          accentColor="cyan"
        />
        {/* Instagram */}
        <InputField
          platform="instagram"
          label="Instagram Username"
          placeholder="e.g. natgeo"
          value={instagram}
          onChange={setInstagram}
          icon={<InstagramIcon size={16} />}
          accentColor="pink"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading || !canSearch}
          className="relative overflow-hidden px-8 py-3 rounded-xl font-bold text-sm tracking-wider uppercase font-mono
            bg-gradient-to-r from-blue-600 to-indigo-600 text-white
            hover:from-blue-500 hover:to-indigo-500
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all duration-200 active:scale-95 shadow-lg shadow-blue-900/30"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              Fetching…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              Analyze
            </span>
          )}
        </button>
      </div>
    </form>
  )
}

function InputField({
  label,
  placeholder,
  value,
  onChange,
  icon,
  accentColor,
}: {
  platform: string
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  icon: React.ReactNode
  accentColor: 'red' | 'cyan' | 'pink'
}) {
  const borderFocus = {
    red: 'focus-within:border-red-700/60',
    cyan: 'focus-within:border-cyan-700/60',
    pink: 'focus-within:border-pink-700/60',
  }[accentColor]

  const iconColor = {
    red: 'text-red-500',
    cyan: 'text-cyan-500',
    pink: 'text-pink-500',
  }[accentColor]

  return (
    <div className="space-y-1.5">
      <label className={`flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider ${iconColor}`}>
        {icon}
        {label}
      </label>
      <div className={`flex items-center gap-2 bg-black/30 border border-white/8 rounded-xl px-3 py-2.5 transition-all ${borderFocus}`}>
        <span className="text-gray-600 text-sm font-mono">@</span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-white text-sm font-mono placeholder-gray-600 input-field focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-gray-600 hover:text-gray-400 transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
