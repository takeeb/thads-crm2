
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

export const dynamic = "force-dynamic"

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        interactions: {
          orderBy: { createdAt: 'desc' },
          include: {
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        calendarEvents: {
          orderBy: { startTime: 'desc' },
        },
        files: {
          include: {
            file: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            interactions: true,
            calendarEvents: true,
            files: true,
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
    const { id } = params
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

    // Check if email already exists for another customer
    if (email) {
      const existingCustomer = await prisma.customer.findUnique({
        where: { email },
      })

      if (existingCustomer && existingCustomer?.id !== id) {
        return NextResponse.json(
          { error: 'Customer with this email already exists' },
          { status: 409 }
        )
      }
    }

    const customer = await prisma.customer.update({
      where: { id },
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
        status,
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

    return NextResponse.json(customer)
  } catch (error: any) {
    console.error('Error updating customer:', error)
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }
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
    const { id } = params

    await prisma.customer.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Customer deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting customer:', error)
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to delete customer' },
      { status: 500 }
    )
  }
}
