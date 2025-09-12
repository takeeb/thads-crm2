
import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  return NextResponse.json({
    categories: [
      {
        id: "demo-cat-1",
        name: "Demo Category",
        color: "#3B82F6", 
        description: "Demo category for testing",
        isActive: true,
        _count: { products: 1 }
      }
    ],
    message: "Product categories API temporarily disabled during deployment"
  })
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "Category creation API temporarily disabled during deployment" 
  }, { status: 503 })
}
