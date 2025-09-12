import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    categories: [],
    message: "Product categories API temporarily disabled during deployment"
  })
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "Product categories API temporarily disabled during deployment" 
  }, { status: 503 })
}
