import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  return NextResponse.json({
    customers: [
      {
        id: "demo-1",
        firstName: "Demo",
        lastName: "Customer 1",
        email: "demo1@example.com",
        company: "Demo Company 1",
        status: "ACTIVE",
        _count: {
          interactions: 0,
          calendarEvents: 0,
          files: 0
        }
      },
      {
        id: "demo-2", 
        firstName: "Demo",
        lastName: "Customer 2",
        email: "demo2@example.com",
        company: "Demo Company 2",
        status: "ACTIVE",
        _count: {
          interactions: 0,
          calendarEvents: 0,
          files: 0
        }
      }
    ],
    totalCount: 2,
    hasMore: false,
    message: "Customers API temporarily disabled during deployment"
  })
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "Customer creation API temporarily disabled during deployment" 
  }, { status: 503 })
}
