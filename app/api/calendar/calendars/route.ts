
import { NextRequest, NextResponse } from 'next/server'
import { GoogleCalendarService } from '@/lib/google-calendar'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('google_access_token')?.value

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const calendarService = new GoogleCalendarService(accessToken)
    const calendars = await calendarService.getCalendars()

    return NextResponse.json({ calendars })
  } catch (error) {
    console.error('Get calendars error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch calendars' },
      { status: 500 }
    )
  }
}
