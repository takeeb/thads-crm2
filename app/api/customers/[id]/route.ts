

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: params.id },
      include: {
        interactions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
        calendarEvents: {
          orderBy: {
            startTime: 'asc',
          },
        },
        files: {
          include: {
            file: true,
          },
        },
        productAllocations: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
        _count: {
          select: {
            interactions: true,
            calendarEvents: true,
            files: true,
            productAllocations: true,
          },
        },
      },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(customer)
  } catch (error) {
    console.error('Error fetching customer:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer' },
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
      status,
      monthlyIncome,
      annualIncome,
      additionalIncome,
    } = body

    // Check if customer exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { id: params.id },
    })

    if (!existingCustomer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Check if email is being changed and if it conflicts with another customer
    if (email && email !== existingCustomer.email) {
      const emailConflict = await prisma.customer.findUnique({
        where: { email },
      })

      if (emailConflict) {
        return NextResponse.json(
          { error: 'Another customer with this email already exists' },
          { status: 409 }
        )
      }
    }

    const customer = await prisma.customer.update({
      where: { id: params.id },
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
        interactions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
        calendarEvents: {
          orderBy: {
            startTime: 'asc',
          },
        },
        files: {
          include: {
            file: true,
          },
        },
        productAllocations: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
        _count: {
          select: {
            interactions: true,
            calendarEvents: true,
            files: true,
            productAllocations: true,
          },
        },
      },
    })

    return NextResponse.json(customer)
  } catch (error) {
    console.error('Error updating customer:', error)
    return NextResponse.json(
      { error: 'Failed to update customer' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if customer exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { id: params.id },
    })

    if (!existingCustomer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    await prisma.customer.delete({
      where: { id: params.id },
    })

    return NextResponse.json(
      { message: 'Customer deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting customer:', error)
    return NextResponse.json(
      { error: 'Failed to delete customer' },
      { status: 500 }
    )
  }
}
