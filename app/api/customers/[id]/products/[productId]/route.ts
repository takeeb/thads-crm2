
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

// DELETE /api/customers/[id]/products/[productId] - Remove product allocation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  try {
    const { id: customerId, productId: customerProductId } = params

    if (!customerId || !customerProductId) {
      return NextResponse.json(
        { error: 'Customer ID and Customer Product ID are required' },
        { status: 400 }
      )
    }

    // Verify the customer product allocation exists and belongs to the customer
    const customerProduct = await prisma.customerProduct.findFirst({
      where: {
        id: customerProductId,
        customerId: customerId,
      },
    })

    if (!customerProduct) {
      return NextResponse.json(
        { error: 'Product allocation not found' },
        { status: 404 }
      )
    }

    await prisma.customerProduct.delete({
      where: {
        id: customerProductId,
      },
    })

    return NextResponse.json(
      { message: 'Product allocation removed successfully' },
      { status: 200 }
    )
  } catch (error: unknown) {
    console.error('Error removing customer product allocation:', error)
    return NextResponse.json(
      { error: 'Failed to remove product allocation' },
      { status: 500 }
    )
  }
}

// PUT /api/customers/[id]/products/[productId] - Update product allocation
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  try {
    const { id: customerId, productId: customerProductId } = params
    const body = await request.json()
    
    const {
      quantity,
      unitPrice,
      totalPrice,
      purchaseDate,
      notes,
      status
    } = body

    if (!customerId || !customerProductId) {
      return NextResponse.json(
        { error: 'Customer ID and Customer Product ID are required' },
        { status: 400 }
      )
    }

    // Verify the customer product allocation exists and belongs to the customer
    const existingCustomerProduct = await prisma.customerProduct.findFirst({
      where: {
        id: customerProductId,
        customerId: customerId,
      },
    })

    if (!existingCustomerProduct) {
      return NextResponse.json(
        { error: 'Product allocation not found' },
        { status: 404 }
      )
    }

    const customerProduct = await prisma.customerProduct.update({
      where: {
        id: customerProductId,
      },
      data: {
        quantity: quantity !== undefined ? quantity : existingCustomerProduct.quantity,
        unitPrice: unitPrice !== undefined ? (unitPrice ? parseFloat(unitPrice.toString()) : null) : existingCustomerProduct.unitPrice,
        totalPrice: totalPrice !== undefined ? (totalPrice ? parseFloat(totalPrice.toString()) : null) : existingCustomerProduct.totalPrice,
        purchaseDate: purchaseDate !== undefined ? (purchaseDate ? new Date(purchaseDate) : null) : existingCustomerProduct.purchaseDate,
        notes: notes !== undefined ? notes : existingCustomerProduct.notes,
        status: status !== undefined ? status : existingCustomerProduct.status,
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

    return NextResponse.json(customerProduct)
  } catch (error: unknown) {
    console.error('Error updating customer product allocation:', error)
    return NextResponse.json(
      { error: 'Failed to update product allocation' },
      { status: 500 }
    )
  }
}
