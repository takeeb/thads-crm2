

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const status = searchParams.get('status')

    let where = {}
    
    if (search) {
      where = {
        ...where,
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
        ],
      }
    }

    if (status && status !== 'all') {
      where = { ...where, status }
    }

    const customers = await prisma.customer.findMany({
      where,
      include: {
        interactions: {
          select: {
            id: true,
            type: true,
            subject: true,
            createdAt: true,
            status: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 5,
        },
        calendarEvents: {
          select: {
            id: true,
            title: true,
            startTime: true,
            eventType: true,
          },
          orderBy: {
            startTime: 'asc',
          },
          take: 3,
        },
        productAllocations: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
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
      orderBy: {
        updatedAt: 'desc',
      },
    })

    return NextResponse.json(customers)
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
      alias,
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
      status = 'ACTIVE',
      monthlyIncome,
      annualIncome,
      additionalIncome,
    } = body

    // Validate required fields
    if (!firstName || !lastName || !email) {
      return NextResponse.json(
        { error: 'First name, last name, and email are required' },
        { status: 400 }
      )
    }

    // Check if customer with email already exists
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
        alias,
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
        monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : null,
        annualIncome: annualIncome ? parseFloat(annualIncome) : null,
        additionalIncome: additionalIncome ? parseFloat(additionalIncome) : null,
      },
      include: {
        interactions: true,
        calendarEvents: true,
        files: true,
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
