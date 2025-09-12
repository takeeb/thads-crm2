
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

// GET /api/products/categories/[id] - Get single category
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const category = await prisma.productCategory.findUnique({
      where: { id },
      include: {
        products: {
          take: 10,
          orderBy: { updatedAt: 'desc' },
          select: {
            id: true,
            name: true,
            sku: true,
            price: true,
            status: true,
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
        { error: 'Category not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error fetching category:', error)
    return NextResponse.json(
      { error: 'Failed to fetch category' },
      { status: 500 }
    )
  }
}

// PUT /api/products/categories/[id] - Update category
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
      color,
      isActive
    } = body

    // Check if category exists
    const existingCategory = await prisma.productCategory.findUnique({
      where: { id },
    })

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      )
    }

    // Check if name conflicts with another category (if changing name)
    if (name && name.trim() !== existingCategory.name) {
      const conflictingCategory = await prisma.productCategory.findUnique({
        where: { name: name.trim() },
      })

      if (conflictingCategory && conflictingCategory.id !== id) {
        return NextResponse.json(
          { error: 'A category with this name already exists' },
          { status: 400 }
        )
      }
    }

    const category = await prisma.productCategory.update({
      where: { id },
      data: {
        name: name?.trim() ?? existingCategory.name,
        description: description !== undefined ? (description?.trim() || null) : existingCategory.description,
        color: color ?? existingCategory.color,
        isActive: isActive !== undefined ? isActive : existingCategory.isActive,
      },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error updating category:', error)
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    )
  }
}

// DELETE /api/products/categories/[id] - Delete category
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Check if category exists
    const existingCategory = await prisma.productCategory.findUnique({
      where: { id },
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
        { error: 'Category not found' },
        { status: 404 }
      )
    }

    // Check if category has products (prevent deletion if it has products)
    if (existingCategory._count.products > 0) {
      return NextResponse.json(
        { error: `Cannot delete category that contains ${existingCategory._count.products} product(s). Please move or delete all products first.` },
        { status: 400 }
      )
    }

    await prisma.productCategory.delete({
      where: { id },
    })

    return NextResponse.json(
      { message: 'Category deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting category:', error)
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    )
  }
}
