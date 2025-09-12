import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const [
      totalCustomers,
      activeCustomers,
      prospectCustomers,
      newThisMonth,
      customersByStatus,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.customer.count({
        where: { status: 'ACTIVE' },
      }),
      prisma.customer.count({
        where: { status: 'PROSPECT' },
      }),
      prisma.customer.count({
        where: {
          createdAt: {
            gte: thirtyDaysAgo,
          },
        },
      }),
      prisma.customer.groupBy({
        by: ['status'],
        _count: true,
      }),
    ])

    const stats = {
      totalCustomers,
      activeCustomers,
      prospectCustomers,
      newThisMonth,
      customersByStatus: customersByStatus?.reduce((acc: any, item: { status: string | null; _count: number }) => {
        acc[item?.status ?? 'UNKNOWN'] = item?._count ?? 0
        return acc
      }, {}),
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching customer stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer stats' },
      { status: 500 }
    )
  }
}

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching customer stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer stats' },
      { status: 500 }
    )
  }
}
