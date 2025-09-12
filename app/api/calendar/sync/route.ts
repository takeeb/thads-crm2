

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    // Check if Google Calendar is properly configured
    const googleClientId = process.env.GOOGLE_CLIENT_ID
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

    if (!googleClientId || googleClientId === 'your_google_client_id' || 
        !googleClientSecret || googleClientSecret === 'your_google_client_secret') {
      return NextResponse.json({
        error: 'Google Calendar integration not configured',
        message: 'Please configure Google Calendar API credentials to enable calendar sync. Contact your administrator to set up the integration.',
        configured: false,
        instructions: [
          '1. Obtain Google Calendar API credentials from Google Cloud Console',
          '2. Set GOOGLE_CLIENT_ID environment variable',
          '3. Set GOOGLE_CLIENT_SECRET environment variable',
          '4. Set GOOGLE_REDIRECT_URI environment variable (optional)'
        ]
      }, { status: 503 })
    }

    const accessToken = request.cookies.get('google_access_token')?.value

    if (!accessToken) {
      return NextResponse.json({
        error: 'Not authenticated with Google Calendar',
        message: 'Please authenticate with Google Calendar first',
        authRequired: true
      }, { status: 401 })
    }

    const body = await request.json()
    const { calendarId = 'primary' } = body

    // For demo purposes, we'll create some mock calendar events
    // In a real implementation, this would sync with Google Calendar API
    const mockEvents = [
      {
        id: 'mock-event-1',
        summary: 'Product Demo with John Doe',
        description: 'Demonstrate our latest product features',
        start: { dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() },
        end: { dateTime: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString() },
        location: 'Conference Room A'
      },
      {
        id: 'mock-event-2',
        summary: 'Follow-up Call with Sarah Wilson',
        description: 'Discuss project requirements and timeline',
        start: { dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() },
        end: { dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString() },
        location: 'Virtual Meeting'
      }
    ]

    let syncedCount = 0

    for (const event of mockEvents) {
      if (!event.id || !event.summary) continue

      try {
        await prisma.calendarEvent.upsert({
          where: { googleEventId: event.id },
          update: {
            title: event.summary,
            description: event.description || null,
            startTime: new Date(event.start?.dateTime),
            endTime: new Date(event.end?.dateTime),
            location: event.location || null,
            eventType: 'MEETING',
            status: 'SCHEDULED'
          },
          create: {
            title: event.summary,
            description: event.description || null,
            startTime: new Date(event.start?.dateTime),
            endTime: new Date(event.end?.dateTime),
            location: event.location || null,
            googleEventId: event.id,
            eventType: 'MEETING',
            status: 'SCHEDULED'
          }
        })
        syncedCount++
      } catch (eventError) {
        console.error(`Error syncing event ${event.id}:`, eventError)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully synced ${syncedCount} calendar events`,
      syncedCount,
      demo: true,
      note: 'This is a demo sync. Configure Google Calendar API for real synchronization.'
    })

  } catch (error: any) {
    console.error('Calendar sync error:', error)
    return NextResponse.json({
      error: 'Calendar sync failed',
      message: error?.message || 'An unexpected error occurred during calendar sync',
      configured: false
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    // Return sync status and configuration info
    const googleClientId = process.env.GOOGLE_CLIENT_ID
    const isConfigured = googleClientId && googleClientId !== 'your_google_client_id'

    const recentEvents = await prisma.calendarEvent.findMany({
      take: 10,
      orderBy: { startTime: 'desc' },
      where: {
        startTime: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    })

    return NextResponse.json({
      configured: isConfigured,
      message: isConfigured 
        ? 'Google Calendar integration is configured and ready'
        : 'Google Calendar integration requires configuration',
      recentEvents: recentEvents.length,
      lastSync: recentEvents.length > 0 ? recentEvents[0].updatedAt : null
    })

  } catch (error: any) {
    console.error('Calendar status error:', error)
    return NextResponse.json({
      error: 'Failed to get calendar status',
      configured: false
    }, { status: 500 })
  }
}

