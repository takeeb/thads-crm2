

import { NextRequest, NextResponse } from 'next/server'
import { GoogleCalendarService } from '@/lib/google-calendar'
import { calendar_v3 } from 'googleapis'

export const dynamic = "force-dynamic"

interface GoogleCalendarEvent extends calendar_v3.Schema$Event {
  id?: string
  summary?: string | null
  description?: string | null
  start?: {
    dateTime?: string | null
    date?: string | null
  } | null
  end?: {
    dateTime?: string | null
    date?: string | null
  } | null
  location?: string | null
  attendees?: Array<{
    email?: string | null
  }> | null
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const calendarId = searchParams.get('calendarId') || 'primary'
    
    const accessToken = request.cookies.get('google_access_token')?.value

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const calendarService = new GoogleCalendarService(accessToken)
    const events = await calendarService.getEvents(calendarId)

    // Transform Google Calendar events to our format
    const transformedEvents = events.map((event: GoogleCalendarEvent) => ({
      id: event.id,
      title: event.summary,
      description: event.description,
      startTime: event.start?.dateTime || event.start?.date,
      endTime: event.end?.dateTime || event.end?.date,
      location: event.location,
      attendees: event.attendees?.map((attendee: { email?: string | null }) => attendee.email).filter(Boolean) || [],
      googleEventId: event.id
    }))

    return NextResponse.json({ events: transformedEvents })
  } catch (error) {
    console.error('Get events error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('google_access_token')?.value

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { calendarId = 'primary', ...eventData } = body

    // Convert datetime-local format to ISO string
    const startTime = new Date(eventData.startTime).toISOString()
    const endTime = new Date(eventData.endTime).toISOString()

    const calendarService = new GoogleCalendarService(accessToken)
    const createdEvent = await calendarService.createEvent(calendarId, {
      ...eventData,
      startTime,
      endTime
    })

    return NextResponse.json({ 
      message: 'Event created successfully',
      event: createdEvent 
    })
  } catch (error) {
    console.error('Create event error:', error)
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    )
  }
}
