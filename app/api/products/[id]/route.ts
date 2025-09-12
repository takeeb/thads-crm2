
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

// GET /api/products/[id] - Get single product
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            description: true,
          },
        },
        files: {
          include: {
            file: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        customerAllocations: {
          include: {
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
          orderBy: { createdAt: 'desc' },
        },
        interactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            customerAllocations: true,
            interactions: true,
            files: true,
          },
        },
      },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}

// PUT /api/products/[id] - Update product
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    
    const {
      name,
      description,
      categoryId,
      sku,
      price,
      cost,
      specifications,
      status
    } = body

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if SKU conflicts with another product (if changing SKU)
    if (sku && sku !== existingProduct.sku) {
      const conflictingProduct = await prisma.product.findUnique({
        where: { sku },
      })

      if (conflictingProduct && conflictingProduct.id !== id) {
        return NextResponse.json(
          { error: 'A product with this SKU already exists' },
          { status: 400 }
        )
      }
    }

    // Verify category exists (if provided)
    if (categoryId) {
      const category = await prisma.productCategory.findUnique({
        where: { id: categoryId },
      })

      if (!category) {
        return NextResponse.json(
          { error: 'Selected category does not exist' },
          { status: 400 }
        )
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: name?.trim() ?? existingProduct.name,
        description: description !== undefined ? (description?.trim() || null) : existingProduct.description,
        categoryId: categoryId !== undefined ? (categoryId || null) : existingProduct.categoryId,
        sku: sku !== undefined ? (sku?.trim() || null) : existingProduct.sku,
        price: price !== undefined ? (price ? parseFloat(price.toString()) : null) : existingProduct.price,
        cost: cost !== undefined ? (cost ? parseFloat(cost.toString()) : null) : existingProduct.cost,
        specifications: specifications !== undefined ? specifications : existingProduct.specifications,
        status: status ?? existingProduct.status,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        _count: {
          select: {
            customerAllocations: true,
            interactions: true,
            files: true,
          },
        },
      },
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

// DELETE /api/products/[id] - Delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            customerAllocations: true,
            interactions: true,
            files: true,
          },
        },
      },
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if product has allocations (prevent deletion if it has customer allocations)
    if (existingProduct._count.customerAllocations > 0) {
      return NextResponse.json(
        { error: 'Cannot delete product that is allocated to customers. Please remove all customer allocations first.' },
        { status: 400 }
      )
    }

    await prisma.product.delete({
      where: { id },
    })

    return NextResponse.json(
      { message: 'Product deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
