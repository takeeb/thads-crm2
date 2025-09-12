
import { NextRequest, NextResponse } from 'next/server'
import { GoogleCalendarService } from '@/lib/google-calendar'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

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
    const { calendarId = 'primary' } = body

    const calendarService = new GoogleCalendarService(accessToken)
    const googleEvents = await calendarService.getEvents(calendarId)

    let syncedCount = 0

    for (const event of googleEvents) {
      if (!event.id || !event.summary) continue

      try {
        await prisma.calendarEvent.upsert({
          where: { googleEventId: event.id },
          update: {
            title: event.summary,
            description: event.description || null,
            startTime: new Date(event.start?.dateTime || event.start?.date),
            endTime: new Date(event.end?.dateTime || event.end?.date),
            location: event.location || null,
            eventType: 'MEETING',
            status: 'SCHEDULED'
          },
          create: {
            title: event.summary,
            description: event.description || null,
            startTime: new Date(event.start?.dateTime || event.start?.date),
            endTime: new Date(event.end?.dateTime || event.end?.date),
            location: event.location || null,
            googleEventId: event.id,
            eventType: 'MEETING',
            status: 'SCHEDULED'
          }
        })
        syncedCount++
      } catch (error) {
        console.error(`Failed to sync event ${event.id}:`, error)
      }
    }

    return NextResponse.json({ 
      message: `Synced ${syncedCount} events successfully`,
      syncedCount 
    })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json(
      { error: 'Failed to sync events' },
      { status: 500 }
    )
  }
}
