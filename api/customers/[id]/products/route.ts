

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// Define types for the interaction with product
type InteractionWithProduct = {
  id: string
  createdAt: Date
  product: {
    id: string
    name: string
    description: string | null
    price: number | null
    category: string | null
    status: string | null
  } | null
}

// GET /api/customers/[id]/products - Get customer product allocations
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        interactions: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                description: true,
                price: true,
                category: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Extract unique products from interactions
    const products = customer.interactions
      .filter((interaction: InteractionWithProduct) => interaction.product)
      .map((interaction: InteractionWithProduct) => ({
        ...interaction.product,
        allocationDate: interaction.createdAt,
        interactionId: interaction.id,
      }))
      .filter((product: any, index: number, self: any[]) => 
        index === self.findIndex((p: any) => p.id === product.id)
      )

    return NextResponse.json({
      customerId: id,
      customerName: `${customer.firstName} ${customer.lastName}`,
      products,
      totalProducts: products.length,
    })
  } catch (error) {
    console.error('Error fetching customer products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer products' },
      { status: 500 }
    )
  }
}

// POST /api/customers/[id]/products - Allocate product to customer
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const { productId, notes } = body

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      )
    }

    // Verify customer exists
    const customer = await prisma.customer.findUnique({
      where: { id },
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

    // Check if product is already allocated to this customer
    const existingInteraction = await prisma.customerInteraction.findFirst({
      where: {
        customerId: id,
        productId: productId,
      },
    })

    if (existingInteraction) {
      return NextResponse.json(
        { error: 'Product already allocated to this customer' },
        { status: 409 }
      )
    }

    // Create interaction for product allocation
    const interaction = await prisma.customerInteraction.create({
      data: {
        customerId: id,
        productId: productId,
        type: 'PRODUCT_ALLOCATION',
        description: `Product "${product.name}" allocated to customer`,
        notes: notes || null,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            category: true,
            status: true,
          },
        },
      },
    })

    return NextResponse.json({
      message: 'Product allocated successfully',
      allocation: {
        interactionId: interaction.id,
        product: interaction.product,
        allocationDate: interaction.createdAt,
        notes: interaction.notes,
      },
    })
  } catch (error) {
    console.error('Error allocating product to customer:', error)
    return NextResponse.json(
      { error: 'Failed to allocate product' },
      { status: 500 }
    )
  }
}

