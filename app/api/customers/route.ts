
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? '')
    const search = searchParams?.get('search') ?? ''
    const status = searchParams?.get('status') ?? ''
    const limit = parseInt(searchParams?.get('limit') ?? '50')
    const offset = parseInt(searchParams?.get('offset') ?? '0')

    const where: any = {}

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.status = status
    }

    const [customers, totalCount] = await Promise.all([
      prisma.customer.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { updatedAt: 'desc' },
        include: {
          interactions: {
            take: 5,
            orderBy: { createdAt: 'desc' },
          },
          calendarEvents: {
            take: 3,
            orderBy: { startTime: 'desc' },
            where: {
              startTime: {
                gte: new Date(),
              },
            },
          },
          _count: {
            select: {
              interactions: true,
              calendarEvents: true,
              files: true,
            },
          },
        },
      }),
      prisma.customer.count({ where }),
    ])

    return NextResponse.json({
      customers,
      totalCount,
      hasMore: offset + limit < totalCount,
    })
  } catch (error) {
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
    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      position,
      address,
      city,
      state,
      zipCode,
      country,
      notes,
      status,
      monthlyIncome,
      annualIncome,
      additionalIncome,
    } = body

    // Check if email already exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
    })

    if (existingCustomer) {
      return NextResponse.json(
        { error: 'Customer with this email already exists' },
        { status: 409 }
      )
    }

    const customer = await prisma.customer.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        company,
        position,
        address,
        city,
        state,
        zipCode,
        country,
        notes,
        status: status ?? 'ACTIVE',
        monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome.toString()) : null,
        annualIncome: annualIncome ? parseFloat(annualIncome.toString()) : null,
        additionalIncome: additionalIncome ? parseFloat(additionalIncome.toString()) : null,
      },
      include: {
        _count: {
          select: {
            interactions: true,
            calendarEvents: true,
            files: true,
          },
        },
      },
    })

    return NextResponse.json(customer, { status: 201 })
  } catch (error) {
    console.error('Error creating customer:', error)
    return NextResponse.json(
      { error: 'Failed to create customer' },
      { status: 500 }
    )
  }
}
