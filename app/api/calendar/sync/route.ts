
import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "Calendar sync API temporarily disabled during deployment",
    message: "Please try again after deployment is complete"
  }, { status: 503 })
}
