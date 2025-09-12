
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

// GET /api/products - Get all products
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? '')
    const search = searchParams?.get('search') ?? ''
    const categoryId = searchParams?.get('categoryId') ?? ''
    const status = searchParams?.get('status') ?? ''
    const limit = parseInt(searchParams?.get('limit') ?? '50')
    const offset = parseInt(searchParams?.get('offset') ?? '0')

    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (categoryId && categoryId !== 'all') {
      where.categoryId = categoryId
    }

    if (status && status !== 'all') {
      where.status = status
    }

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { updatedAt: 'desc' },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          files: {
            include: {
              file: true,
            },
            take: 5,
          },
          _count: {
            select: {
              customerAllocations: true,
              interactions: true,
              files: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      products,
      totalCount,
      hasMore: offset + limit < totalCount,
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

// POST /api/products - Create new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const {
      name,
      description,
      categoryId,
      sku,
      price,
      cost,
      specifications,
      status = 'ACTIVE'
    } = body

    if (!name?.trim()) {
      return NextResponse.json(
        { error: 'Product name is required' },
        { status: 400 }
      )
    }

    // Check if SKU already exists (if provided)
    if (sku) {
      const existingProduct = await prisma.product.findUnique({
        where: { sku },
      })

      if (existingProduct) {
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

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        categoryId: categoryId || null,
        sku: sku?.trim() || null,
        price: price ? parseFloat(price.toString()) : null,
        cost: cost ? parseFloat(cost.toString()) : null,
        specifications: specifications || null,
        status,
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

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
