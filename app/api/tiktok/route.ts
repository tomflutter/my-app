import { NextRequest, NextResponse } from 'next/server'
import { ApiResponse, ContentItem } from '@/lib/api'

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url)
    const username = searchParams.get('username')

    if (!username) {
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Username parameter is required' },
            { status: 400 }
        )
    }

    const rapidApiKey = process.env.RAPIDAPI_KEY
    if (!rapidApiKey) {
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'RapidAPI key not configured. Please set RAPIDAPI_KEY in your .env.local file.' },
            { status: 500 }
        )
    }

    const cleanUsername = username.startsWith('@') ? username.slice(1) : username

    try {
        // ── 1. Fetch user info ──────────────────────────────────────────
        const userInfoRes = await fetch(
            `https://tiktok-scraper7.p.rapidapi.com/user/info?unique_id=${encodeURIComponent(cleanUsername)}`,
            {
                headers: {
                    'x-rapidapi-key': rapidApiKey,
                    'x-rapidapi-host': 'tiktok-scraper7.p.rapidapi.com',
                },
            }
        )

        if (!userInfoRes.ok) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: `TikTok user @${cleanUsername} not found.` },
                { status: 404 }
            )
        }

        const userInfoData = await userInfoRes.json()
        const userInfo = userInfoData.data?.user || userInfoData.userInfo?.user
        const userStats = userInfoData.data?.stats || userInfoData.userInfo?.stats

        if (!userInfo) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: `Could not retrieve TikTok user data for @${cleanUsername}.` },
                { status: 404 }
            )
        }

        // ── 2. Fetch user posts ─────────────────────────────────────────
        const postsRes = await fetch(
            `https://tiktok-scraper7.p.rapidapi.com/user/posts?unique_id=${encodeURIComponent(cleanUsername)}&count=5`,
            {
                headers: {
                    'x-rapidapi-key': rapidApiKey,
                    'x-rapidapi-host': 'tiktok-scraper7.p.rapidapi.com',
                },
            }
        )

        let contents: ContentItem[] = []

        if (postsRes.ok) {
            const postsData = await postsRes.json()
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const rawVideos: any[] = postsData.data?.videos || postsData.videos || []

            // Debug: prints to your terminal so you can inspect the exact field names
            if (rawVideos.length > 0) {
                console.log('[TikTok] raw video keys:', Object.keys(rawVideos[0]))
                console.log('[TikTok] sample video:', JSON.stringify(rawVideos[0]).slice(0, 600))
            }

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            contents = rawVideos.slice(0, 5).map((v: any): ContentItem => {

                // ── Safe integer parser ───────────────────────────────────
                const safeInt = (val: unknown): number => {
                    const n = parseInt(String(val ?? 0), 10)
                    return isNaN(n) ? 0 : n
                }

                // ── View count ────────────────────────────────────────────
                // `play` in TikTok Scraper7 = MP4 video URL (string), NOT view count!
                // Real view count is in: play_count / statistics.play_count
                const views = safeInt(
                    v.play_count ??
                    v.statistics?.play_count ??
                    v.stats?.playCount ??
                    v.playCount ??
                    v.views ??
                    0
                )

                // ── Thumbnail ─────────────────────────────────────────────
                // Reject any URL that is a video file (.mp4, .m3u8, .webm)
                const isImg = (u?: unknown): u is string =>
                    typeof u === 'string' &&
                    u.startsWith('http') &&
                    !/\.(mp4|m3u8|webm)/i.test(u.split('?')[0])

                const thumbnail =
                    (isImg(v.cover) ? v.cover : null) ??
                    (isImg(v.origin_cover) ? v.origin_cover : null) ??
                    (isImg(v.dynamic_cover) ? v.dynamic_cover : null) ??
                    ''

                // ── Video ID ──────────────────────────────────────────────
                const videoId = String(v.video_id || v.aweme_id || v.id || '')

                return {
                    id: videoId,
                    title: String(v.title || v.desc || v.caption || '(No caption)').slice(0, 120),
                    views,
                    thumbnail,
                    url: `https://www.tiktok.com/@${cleanUsername}/video/${videoId}`,
                    likes: safeInt(v.digg_count ?? v.statistics?.digg_count ?? v.stats?.diggCount ?? 0),
                    comments: safeInt(v.comment_count ?? v.statistics?.comment_count ?? v.stats?.commentCount ?? 0),
                }
            })
        }

        // ── 3. Total views = sum of fetched content ─────────────────────
        const totalViews = contents.reduce((sum, c) => sum + c.views, 0)

        const followers = parseInt(
            String(userStats?.followerCount ?? userStats?.fans ?? userStats?.follower_count ?? 0),
            10
        )

        return NextResponse.json<ApiResponse>({
            success: true,
            data: {
                platform: 'tiktok',
                username: cleanUsername,
                displayName: userInfo.nickname || userInfo.uniqueId || cleanUsername,
                profileImage:
                    userInfo.avatarLarger ||
                    userInfo.avatarMedium ||
                    userInfo.avatar_larger?.url_list?.[0] ||
                    userInfo.avatar ||
                    '',
                followers,
                totalViews,
                contents,
                profileUrl: `https://www.tiktok.com/@${cleanUsername}`,
                verified: userInfo.verified || false,
            },
        })
    } catch (error) {
        console.error('TikTok API error:', error)
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch TikTok data. Please try again later.' },
            { status: 500 }
        )
    }
}