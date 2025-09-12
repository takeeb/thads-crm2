

import { NextRequest, NextResponse } from 'next/server'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const googleClientId = process.env.GOOGLE_CLIENT_ID
    const googleRedirectUri = process.env.GOOGLE_REDIRECT_URI

    // Check if Google Calendar is properly configured
    if (!googleClientId || googleClientId === 'your_google_client_id' || !process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET === 'your_google_client_secret') {
      return NextResponse.json({
        error: 'Google Calendar integration not configured',
        message: 'Please configure Google Calendar API credentials in your environment variables to enable calendar sync.',
        configured: false
      }, { status: 503 })
    }

    // Build Google OAuth URL
    const scopes = [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events'
    ].join(' ')

    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${encodeURIComponent(googleClientId)}&` +
      `redirect_uri=${encodeURIComponent(googleRedirectUri || 'http://localhost:3000/api/calendar/callback')}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scopes)}&` +
      `access_type=offline&` +
      `prompt=consent`

    return NextResponse.redirect(googleAuthUrl)

  } catch (error: any) {
    console.error('Google Calendar auth error:', error)
    return NextResponse.json({
      error: 'Authentication setup failed',
      message: 'Unable to initiate Google Calendar authentication',
      configured: false
    }, { status: 500 })
  }
}

