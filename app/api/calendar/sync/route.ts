

import { NextRequest, NextResponse } from 'next/server'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    // Calendar sync functionality is temporarily disabled
    // This is a stub to prevent build errors until Google Calendar integration is properly configured
    
    return NextResponse.json(
      { 
        message: 'Calendar sync is temporarily unavailable',
        status: 'disabled'
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error in calendar sync:', error)
    return NextResponse.json(
      { error: 'Calendar sync failed' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Return sync status
    return NextResponse.json({
      status: 'disabled',
      message: 'Calendar sync is temporarily unavailable',
      lastSync: null,
      syncEnabled: false
    })
  } catch (error) {
    console.error('Error getting calendar sync status:', error)
    return NextResponse.json(
      { error: 'Failed to get sync status' },
      { status: 500 }
    )
  }
}
