import { NextRequest, NextResponse } from 'next/server'
import { ApiResponse, ContentItem } from '@/lib/api'


const YT_API_BASE = 'https://www.googleapis.com/youtube/v3'

function formatNumber(n: number): number {
  return n
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const channelQuery = searchParams.get('channel')

  if (!channelQuery) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Channel parameter is required' }, { status: 400 })
  }

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'YouTube API key not configured. Please set YOUTUBE_API_KEY in your .env.local file.' }, { status: 500 })
  }

  try {
    // Step 1: Search for channel by username or handle
    let channelId = ''

    // Try direct channel ID (starts with UC)
    if (channelQuery.startsWith('UC')) {
      channelId = channelQuery
    } else {
      // Try forHandle (e.g. @username)
      const handle = channelQuery.startsWith('@') ? channelQuery : `@${channelQuery}`
      const searchUrl = `${YT_API_BASE}/channels?part=id,snippet&forHandle=${encodeURIComponent(handle)}&key=${apiKey}`
      const searchRes = await fetch(searchUrl)
      const searchData = await searchRes.json()

      if (searchData.items && searchData.items.length > 0) {
        channelId = searchData.items[0].id
      } else {
        // Fallback: search by name
        const fallbackUrl = `${YT_API_BASE}/search?part=snippet&type=channel&q=${encodeURIComponent(channelQuery)}&maxResults=1&key=${apiKey}`
        const fallbackRes = await fetch(fallbackUrl)
        const fallbackData = await fallbackRes.json()
        if (fallbackData.items && fallbackData.items.length > 0) {
          channelId = fallbackData.items[0].snippet.channelId
        }
      }
    }

    if (!channelId) {
      return NextResponse.json<ApiResponse>({ success: false, error: `Channel "${channelQuery}" not found on YouTube.` }, { status: 404 })
    }

    // Step 2: Get channel details
    const channelUrl = `${YT_API_BASE}/channels?part=snippet,statistics,brandingSettings&id=${channelId}&key=${apiKey}`
    const channelRes = await fetch(channelUrl)
    const channelData = await channelRes.json()

    if (!channelData.items || channelData.items.length === 0) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Channel details not found.' }, { status: 404 })
    }

    const channel = channelData.items[0]
    const snippet = channel.snippet
    const stats = channel.statistics

    // Step 3: Get upload playlist
    const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads
    let videos: ContentItem[] = []

    if (uploadsPlaylistId) {
      // Get playlist items
      const playlistUrl = `${YT_API_BASE}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=5&key=${apiKey}`
      const playlistRes = await fetch(playlistUrl)
      const playlistData = await playlistRes.json()

      if (playlistData.items && playlistData.items.length > 0) {
        const videoIds = playlistData.items.map((item: { snippet: { resourceId: { videoId: string } } }) => item.snippet.resourceId.videoId).join(',')
        const videoUrl = `${YT_API_BASE}/videos?part=snippet,statistics&id=${videoIds}&key=${apiKey}`
        const videoRes = await fetch(videoUrl)
        const videoData = await videoRes.json()

        videos = (videoData.items || []).map((v: {
          id: string
          snippet: { title: string; thumbnails: { medium?: { url: string }; default?: { url: string } }; publishedAt: string }
          statistics: { viewCount?: string; likeCount?: string; commentCount?: string }
        }) => ({
          id: v.id,
          title: v.snippet.title,
          views: parseInt(v.statistics.viewCount || '0', 10),
          thumbnail: v.snippet.thumbnails?.medium?.url || v.snippet.thumbnails?.default?.url || '',
          url: `https://youtube.com/watch?v=${v.id}`,
          publishedAt: v.snippet.publishedAt,
          likes: parseInt(v.statistics.likeCount || '0', 10),
          comments: parseInt(v.statistics.commentCount || '0', 10),
        }))
      }
    }

    // If no uploads playlist, try search
    if (videos.length === 0) {
      const searchVideosUrl = `${YT_API_BASE}/search?part=snippet&channelId=${channelId}&type=video&order=date&maxResults=5&key=${apiKey}`
      const searchVideosRes = await fetch(searchVideosUrl)
      const searchVideosData = await searchVideosRes.json()

      if (searchVideosData.items && searchVideosData.items.length > 0) {
        const videoIds = searchVideosData.items.map((item: { id: { videoId: string } }) => item.id.videoId).join(',')
        const videoStatsUrl = `${YT_API_BASE}/videos?part=snippet,statistics&id=${videoIds}&key=${apiKey}`
        const videoStatsRes = await fetch(videoStatsUrl)
        const videoStatsData = await videoStatsRes.json()

        videos = (videoStatsData.items || []).map((v: {
          id: string
          snippet: { title: string; thumbnails: { medium?: { url: string }; default?: { url: string } }; publishedAt: string }
          statistics: { viewCount?: string; likeCount?: string; commentCount?: string }
        }) => ({
          id: v.id,
          title: v.snippet.title,
          views: parseInt(v.statistics.viewCount || '0', 10),
          thumbnail: v.snippet.thumbnails?.medium?.url || v.snippet.thumbnails?.default?.url || '',
          url: `https://youtube.com/watch?v=${v.id}`,
          publishedAt: v.snippet.publishedAt,
          likes: parseInt(v.statistics.likeCount || '0', 10),
          comments: parseInt(v.statistics.commentCount || '0', 10),
        }))
      }
    }

    const totalViews = parseInt(stats.viewCount || '0', 10)
    const followers = parseInt(stats.subscriberCount || '0', 10)

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        platform: 'youtube',
        username: channelQuery,
        displayName: snippet.title,
        profileImage: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
        followers: formatNumber(followers),
        totalViews: formatNumber(totalViews),
        contents: videos,
        profileUrl: `https://youtube.com/channel/${channelId}`,
        verified: false,
      },
    })
  } catch (error) {
    console.error('YouTube API error:', error)
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch YouTube data. Please check your API key and try again.' }, { status: 500 })
  }
}
