
import { NextRequest, NextResponse } from 'next/server'
// TEMPORARY: Stub to prevent build failures - replace with full implementation after deployment
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  return NextResponse.json({
    products: [
      {
        id: "demo-prod-1",
        name: "Demo Product 1", 
        description: "This is a demo product",
        sku: "DEMO-001",
        price: 99.99,
        cost: 50.00,
        status: "ACTIVE",
        category: { id: "demo-cat-1", name: "Demo Category", color: "#3B82F6" },
        _count: { customerAllocations: 0, interactions: 0, files: 0 }
      }
    ],
    totalCount: 1,
    hasMore: false,
    message: "Products API temporarily disabled during deployment"
  })
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ 
    error: "Product creation API temporarily disabled during deployment" 
  }, { status: 503 })
}
