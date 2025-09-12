

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

interface CustomerStatusGroup {
  status: string
  _count: {
    status: number
  }
}

interface InteractionTypeGroup {
  type: string
  _count: {
    type: number
  }
}

interface CustomerWithCreatedAt {
  createdAt: Date
}

export async function GET(request: NextRequest) {
  try {
    const totalCustomers = await prisma.customer.count()
    
    const customersByStatus = await prisma.customer.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    })

    const recentCustomers = await prisma.customer.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        company: true,
        status: true,
        createdAt: true,
      },
    })

    const totalInteractions = await prisma.interaction.count()
    
    const interactionsByType = await prisma.interaction.groupBy({
      by: ['type'],
      _count: {
        type: true,
      },
    })

    const totalRevenue = await prisma.customerProduct.aggregate({
      _sum: {
        totalPrice: true,
      },
    })

    const monthlyStats = await prisma.customer.findMany({
      select: {
        createdAt: true,
      },
    })

    // Group customers by month for the last 12 months
    const monthlyCustomers = monthlyStats.reduce((acc: Record<string, number>, customer: CustomerWithCreatedAt) => {
      const month = customer.createdAt.toISOString().substring(0, 7) // YYYY-MM
      acc[month] = (acc[month] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const stats = {
      totalCustomers,
      customersByStatus: customersByStatus.reduce((acc: Record<string, number>, item: CustomerStatusGroup) => {
        acc[item.status] = item._count.status
        return acc
      }, {} as Record<string, number>),
      recentCustomers,
      totalInteractions,
      interactionsByType: interactionsByType.reduce((acc: Record<string, number>, item: InteractionTypeGroup) => {
        acc[item.type] = item._count.type
        return acc
      }, {} as Record<string, number>),
      totalRevenue: totalRevenue._sum.totalPrice || 0,
      monthlyCustomers,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching customer stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer statistics' },
      { status: 500 }
    )
  }
}
