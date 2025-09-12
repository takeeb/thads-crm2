
import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'

export const dynamic = "force-dynamic"

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXTAUTH_URL}/api/calendar/callback`
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json(
        { error: 'Authorization code not provided' },
        { status: 400 }
      )
    }

    const { tokens } = await oauth2Client.getToken(code)
    
    // Store tokens in session/database here
    // For now, we'll store in a simple way - in production you'd want to encrypt these
    const response = NextResponse.redirect(new URL('/?calendar=connected', request.url))
    
    // Set secure cookies
    response.cookies.set('google_access_token', tokens.access_token || '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: (tokens.expiry_date ? Math.floor((tokens.expiry_date - Date.now()) / 1000) : 3600),
      sameSite: 'lax'
    })
    
    if (tokens.refresh_token) {
      response.cookies.set('google_refresh_token', tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 24 * 60 * 60, // 30 days
        sameSite: 'lax'
      })
    }

    return response
  } catch (error) {
    console.error('Token exchange error:', error)
    return NextResponse.redirect(new URL('/?calendar=error', request.url))
  }
}
