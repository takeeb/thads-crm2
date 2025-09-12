import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "Signup temporarily disabled during deployment. Use admin login instead." 
  }, { status: 503 })
}
