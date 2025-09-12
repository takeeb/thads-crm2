

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// DELETE /api/customers/[id]/products/[productId] - Remove product allocation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  try {
    const { id, productId } = params

    // Find the interaction for this customer-product allocation
    const interaction = await prisma.customerInteraction.findFirst({
      where: {
        customerId: id,
        productId: productId,
        type: 'PRODUCT_ALLOCATION',
      },
    })

    if (!interaction) {
      return NextResponse.json(
        { error: 'Product allocation not found for this customer' },
        { status: 404 }
      )
    }

    // Delete the interaction (which removes the product allocation)
    await prisma.customerInteraction.delete({
      where: { id: interaction.id },
    })

    return NextResponse.json({
      message: 'Product allocation removed successfully',
      removedAllocation: {
        customerId: id,
        productId: productId,
        interactionId: interaction.id,
        removalDate: new Date(),
      },
    })
  } catch (error) {
    console.error('Error removing product allocation:', error)
    return NextResponse.json(
      { error: 'Failed to remove product allocation' },
      { status: 500 }
    )
  }
}

// GET /api/customers/[id]/products/[productId] - Get specific product allocation details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  try {
    const { id, productId } = params

    const interaction = await prisma.customerInteraction.findFirst({
      where: {
        customerId: id,
        productId: productId,
        type: 'PRODUCT_ALLOCATION',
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
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            company: true,
          },
        },
      },
    })

    if (!interaction) {
      return NextResponse.json(
        { error: 'Product allocation not found for this customer' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      allocationDetails: {
        interactionId: interaction.id,
        customer: interaction.customer,
        product: interaction.product,
        allocationDate: interaction.createdAt,
        notes: interaction.notes,
        description: interaction.description,
      },
    })
  } catch (error) {
    console.error('Error fetching product allocation details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch allocation details' },
      { status: 500 }
    )
  }
}

