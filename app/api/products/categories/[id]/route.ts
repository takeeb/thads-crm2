

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const category = await prisma.productCategory.findUnique({
      where: { id: params.id },
      include: {
        products: {
          include: {
            _count: {
              select: {
                customerAllocations: true,
                interactions: true,
                files: true,
              },
            },
          },
          orderBy: {
            name: 'asc',
          },
        },
        _count: {
          select: {
            products: true,
          },
        },
      },
    })

    if (!category) {
      return NextResponse.json(
        { error: 'Product category not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error fetching product category:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product category' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, description, color, isActive } = body

    // Check if category exists
    const existingCategory = await prisma.productCategory.findUnique({
      where: { id: params.id },
    })

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Product category not found' },
        { status: 404 }
      )
    }

    // Check if name is being changed and if it conflicts with another category
    if (name && name !== existingCategory.name) {
      const nameConflict = await prisma.productCategory.findUnique({
        where: { name },
      })

      if (nameConflict) {
        return NextResponse.json(
          { error: 'Another category with this name already exists' },
          { status: 409 }
        )
      }
    }

    const category = await prisma.productCategory.update({
      where: { id: params.id },
      data: {
        name,
        description,
        color,
        isActive,
      },
      include: {
        products: {
          include: {
            _count: {
              select: {
                customerAllocations: true,
                interactions: true,
                files: true,
              },
            },
          },
          orderBy: {
            name: 'asc',
          },
        },
        _count: {
          select: {
            products: true,
          },
        },
      },
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error updating product category:', error)
    return NextResponse.json(
      { error: 'Failed to update product category' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if category exists
    const existingCategory = await prisma.productCategory.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    })

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Product category not found' },
        { status: 404 }
      )
    }

    // Check if category has products
    if (existingCategory._count.products > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category that contains products' },
        { status: 409 }
      )
    }

    await prisma.productCategory.delete({
      where: { id: params.id },
    })

    return NextResponse.json(
      { message: 'Product category deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting product category:', error)
    return NextResponse.json(
      { error: 'Failed to delete product category' },
      { status: 500 }
    )
  }
}
