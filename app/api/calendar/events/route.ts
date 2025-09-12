

import { NextRequest, NextResponse } from 'next/server'
import { GoogleCalendarService } from '@/lib/google-calendar'
import { calendar_v3 } from 'googleapis'

export const dynamic = "force-dynamic"

// Custom interface that doesn't conflict with Google Calendar types
interface TransformedCalendarEvent {
  id?: string
  title?: string | null
  description?: string | null
  startTime?: string | null
  endTime?: string | null
  location?: string | null
  attendees?: string[]
  googleEventId?: string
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
    const transformedEvents: TransformedCalendarEvent[] = events.map((event: calendar_v3.Schema$Event) => ({
      id: event.id || undefined,
      title: event.summary || null,
      description: event.description || null,
      startTime: event.start?.dateTime || event.start?.date || null,
      endTime: event.end?.dateTime || event.end?.date || null,
      location: event.location || null,
      attendees: event.attendees?.map((attendee) => attendee.email).filter((email): email is string => Boolean(email)) || [],
      googleEventId: event.id || undefined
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
