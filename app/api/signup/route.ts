
import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "User registration API temporarily disabled during deployment" 
  }, { status: 503 })
}
