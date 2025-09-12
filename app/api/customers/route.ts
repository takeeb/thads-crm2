import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? '')
    const search = searchParams?.get('search') ?? ''
    const status = searchParams?.get('status') ?? ''
    const limit = parseInt(searchParams?.get('limit') ?? '50')
    const offset = parseInt(searchParams?.get('offset') ?? '0')

    const whereClause: any = {}
    
    if (search) {
      whereClause.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    if (status && status !== 'all') {
      whereClause.status = status
    }

    const customers = await prisma.customer.findMany({
      where: whereClause,
      include: {
        _count: {
          select: {
            interactions: true,
            calendarEvents: true,
            files: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    const totalCount = await prisma.customer.count({ where: whereClause })

    return NextResponse.json({
      customers,
      totalCount,
      hasMore: offset + limit < totalCount
    })
  } catch (error: unknown) {
    console.error('Error fetching customers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const customer = await prisma.customer.create({
      data: {
        ...body,
        status: body?.status ?? 'ACTIVE'
      },
      include: {
        _count: {
          select: {
            interactions: true,
            calendarEvents: true,
            files: true
          }
        }
      }
    })

    return NextResponse.json(customer)
  } catch (error: unknown) {
    console.error('Error creating customer:', error)
    return NextResponse.json(
      { error: 'Failed to create customer' },
      { status: 500 }
    )
  }
}
