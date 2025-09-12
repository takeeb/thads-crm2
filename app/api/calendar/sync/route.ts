
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    // Temporary: Calendar sync functionality disabled during deployment
    // TODO: Add calendar events table to database schema first
    
    return NextResponse.json({ 
      message: 'Calendar sync temporarily disabled during deployment setup',
      syncedCount: 0,
      note: 'Calendar functionality will be enabled after database schema is updated'
    })
  } catch (error) {
    console.error('Calendar sync error:', error)
    return NextResponse.json(
      { error: 'Calendar sync not available' },
      { status: 500 }
    )
  }
}
