import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({
    id: params.id,
    firstName: "Demo",
    lastName: "Customer", 
    email: "demo@example.com",
    message: "Customer details API temporarily disabled during deployment"
  })
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({ 
    error: "Customer update API temporarily disabled during deployment" 
  }, { status: 503 })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({ 
    error: "Customer delete API temporarily disabled during deployment" 
  }, { status: 503 })
}
