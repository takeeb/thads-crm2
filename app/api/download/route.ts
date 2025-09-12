
import { NextRequest, NextResponse } from 'next/server'  
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    error: "File download API temporarily disabled during deployment" 
  }, { status: 503 })
}
