
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

// GET /api/customers/[id]/products - Get customer product allocations
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const customerId = params.id

    if (!customerId) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      )
    }

    const customerProducts = await prisma.customerProduct.findMany({
      where: {
        customerId: customerId,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            sku: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ customerProducts })
  } catch (error: unknown) {
    console.error('Error fetching customer products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer products' },
      { status: 500 }
    )
  }
}

// POST /api/customers/[id]/products - Add product allocation
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const customerId = params.id
    const body = await request.json()
    
    const {
      productId,
      quantity,
      unitPrice,
      totalPrice,
      purchaseDate,
      notes,
      status = 'purchased'
    } = body

    if (!customerId || !productId) {
      return NextResponse.json(
        { error: 'Customer ID and Product ID are required' },
        { status: 400 }
      )
    }

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Quantity must be at least 1' },
        { status: 400 }
      )
    }

    // Verify customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    const customerProduct = await prisma.customerProduct.create({
      data: {
        customerId,
        productId,
        quantity,
        unitPrice: unitPrice ? parseFloat(unitPrice.toString()) : null,
        totalPrice: totalPrice ? parseFloat(totalPrice.toString()) : null,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        notes,
        status,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            sku: true,
          },
        },
      },
    })

    return NextResponse.json(customerProduct, { status: 201 })
  } catch (error: unknown) {
    console.error('Error creating customer product allocation:', error)
    return NextResponse.json(
      { error: 'Failed to allocate product' },
      { status: 500 }
    )
  }
}
