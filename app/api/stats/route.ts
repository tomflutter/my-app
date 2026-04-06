import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const platform = searchParams.get('platform')
  const username = searchParams.get('username')

  if (!platform || !username) {
    return NextResponse.json({ success: false, error: 'platform and username required' }, { status: 400 })
  }

  const baseUrl = new URL(req.url).origin

  let apiUrl: string
  if (platform === 'youtube') {
    apiUrl = `${baseUrl}/api/youtube?channel=${encodeURIComponent(username)}`
  } else if (platform === 'tiktok') {
    apiUrl = `${baseUrl}/api/tiktok?username=${encodeURIComponent(username)}`
  } else if (platform === 'instagram') {
    apiUrl = `${baseUrl}/api/instagram?username=${encodeURIComponent(username)}`
  } else {
    return NextResponse.json({ success: false, error: `Unknown platform: ${platform}` }, { status: 400 })
  }

  const res = await fetch(apiUrl)
  const data = await res.json()
  return NextResponse.json(data, { status: res.ok ? 200 : res.status })
}