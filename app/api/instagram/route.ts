import { NextRequest, NextResponse } from 'next/server'
import { ApiResponse, ContentItem } from '@/types'

const HOST = 'instagram-scraper21.p.rapidapi.com'
const BASE = `https://${HOST}/api/v1`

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
            { success: false, error: 'RapidAPI key not configured.' },
            { status: 500 }
        )
    }

    const cleanUsername = username.startsWith('@') ? username.slice(1) : username

    const headers = {
        'x-rapidapi-key': rapidApiKey,
        'x-rapidapi-host': HOST,
        'Content-Type': 'application/json',
    }

    try {
        // ── 1. Get user info — endpoint /info?username= (CONFIRMED) ────
        const infoRes = await fetch(
            `${BASE}/info?id_or_username=${encodeURIComponent(cleanUsername)}`,
            { method: 'GET', headers }
        )

        const infoRaw = await infoRes.json()
        console.log('[Instagram] /info →', JSON.stringify(infoRaw).slice(0, 600))

        if (!infoRes.ok || infoRaw.message || infoRaw.error || infoRaw.detail) {
            const errMsg = infoRaw.message || infoRaw.error || infoRaw.detail || `User @${cleanUsername} not found.`
            return NextResponse.json<ApiResponse>(
                { success: false, error: `Instagram: ${errMsg}` },
                { status: 404 }
            )
        }

        // Response shape: { status: "ok", data: { user: { id, username, ... } } }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const user: any =
            infoRaw?.data?.user ||
            infoRaw?.data ||
            infoRaw?.user ||
            infoRaw

        const userId: string = String(user?.id || user?.pk || '')

        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: `Could not get user ID for @${cleanUsername}.` },
                { status: 404 }
            )
        }

        console.log('[Instagram] user keys:', Object.keys(user))
        console.log('[Instagram] user sample:', JSON.stringify(user).slice(0, 800))
        console.log('[Instagram] userId:', userId)

        // ── 2. Get posts — try multiple endpoint patterns with id ───────
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let postsRaw: any = null

        const postEndpoints = [
            `${BASE}/posts?username=${encodeURIComponent(cleanUsername)}&count=5`,
            `${BASE}/reels?id_or_username=${encodeURIComponent(cleanUsername)}&count=5`,
        ]

        for (const url of postEndpoints) {
            const res = await fetch(url, { method: 'GET', headers })
            const raw = await res.json()
            console.log(`[Instagram] ${url} →`, JSON.stringify(raw).slice(0, 400))

            if (res.ok && !raw.message && !raw.error && !raw.detail) {
                postsRaw = raw
                console.log('[Instagram] posts found at:', url)
                break
            }
        }

        // ── 3. Parse posts ──────────────────────────────────────────────
        let contents: ContentItem[] = []

        if (postsRaw) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const items: any[] =
                postsRaw?.data?.posts ||
                postsRaw?.data?.items ||
                postsRaw?.data?.edges?.map((e: { node: unknown }) => e.node) ||
                postsRaw?.items ||
                postsRaw?.posts ||
                postsRaw?.reels ||
                (Array.isArray(postsRaw?.data) ? postsRaw.data : [])

            console.log('[Instagram] total items:', items.length)
            if (items.length > 0) {
                console.log('[Instagram] first item keys:', Object.keys(items[0]))
                console.log('[Instagram] first item sample:', JSON.stringify(items[0]).slice(0, 600))
            }

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            contents = items.slice(0, 5).map((item: any): ContentItem => {
                const safeInt = (val: unknown): number => {
                    const n = parseInt(String(val ?? 0), 10)
                    return isNaN(n) ? 0 : n
                }

                // Confirmed fields: code, pk, id, caption (string), image[], like_count, link
                const code = item.code || item.shortcode || ''

                const views = safeInt(
                    item.video_view_count ??
                    item.view_count ??
                    item.video?.[0]?.view_count ??
                    item.play_count ??
                    0
                )

                // image[] confirmed from actual response
                const thumbnail =
                    item.image?.[0]?.url ||
                    item.video?.[0]?.thumbnail ||
                    item.thumbnail_url ||
                    item.display_url ||
                    ''

                // caption is plain string in this API
                const caption = typeof item.caption === 'string'
                    ? item.caption
                    : item.caption?.text || ''

                return {
                    id: String(item.id || item.pk || code),
                    title: (caption || '(No caption)').slice(0, 120),
                    views,
                    thumbnail,
                    url: item.link || `https://www.instagram.com/p/${code}/`,
                    likes: safeInt(item.like_count ?? 0),
                    comments: safeInt(item.comment_count ?? 0),
                }
            })
        }

        // API does not return view_count — use total likes as substitute
        const totalViews = contents.reduce((sum, c) => sum + (c.likes ?? 0), 0)

        // ── 4. Build response ───────────────────────────────────────────
        const followers =
            user.follower_count ??
            user.edge_followed_by?.count ??
            user.followers_count ??
            0

        const profileImage =
            user.profile_pic_url_hd ||
            user.profile_pic_url ||
            user.hd_profile_pic_url_info?.url ||
            ''

        const displayName =
            user.full_name ||
            user.name ||
            user.username ||
            cleanUsername

        return NextResponse.json<ApiResponse>({
            success: true,
            data: {
                platform: 'instagram',
                username: cleanUsername,
                displayName,
                profileImage,
                followers: parseInt(String(followers), 10),
                totalViews,
                contents,
                profileUrl: `https://www.instagram.com/${cleanUsername}/`,
                verified: user.is_verified || false,
            },
        })
    } catch (error) {
        console.error('[Instagram] Unhandled error:', error)
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch Instagram data. Please try again later.' },
            { status: 500 }
        )
    }
}