
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  try {
    // Create a default user
    const hashedPassword = await bcrypt.hash('admin123', 12)
    
    const user = await prisma.user.upsert({
      where: { email: 'admin@thadscrm.com' },
      update: {},
      create: {
        email: 'admin@thadscrm.com',
        name: 'Admin User',
        password: hashedPassword,
      },
    })
    console.log('✅ Created admin user:', user.email)

    // Create some sample product categories
    const techCategory = await prisma.productCategory.upsert({
      where: { name: 'Technology' },
      update: {},
      create: {
        name: 'Technology',
        description: 'Tech products and services',
        color: '#3B82F6',
      },
    })

    const servicesCategory = await prisma.productCategory.upsert({
      where: { name: 'Services' },
      update: {},
      create: {
        name: 'Services',
        description: 'Professional services',
        color: '#10B981',
      },
    })

    console.log('✅ Created product categories')

    // Create some sample products
    await prisma.product.upsert({
      where: { sku: 'TECH-001' },
      update: {},
      create: {
        name: 'MacBook Pro 16"',
        description: 'High-performance laptop for professionals',
        categoryId: techCategory.id,
        sku: 'TECH-001',
        price: 2499.00,
        cost: 1999.00,
        status: 'ACTIVE',
      },
    })

    await prisma.product.upsert({
      where: { sku: 'SERV-001' },
      update: {},
      create: {
        name: 'Web Development',
        description: 'Custom web development services',
        categoryId: servicesCategory.id,
        sku: 'SERV-001',
        price: 5000.00,
        cost: 3000.00,
        status: 'ACTIVE',
      },
    })

    console.log('✅ Created sample products')

    // Create some sample customers
    await prisma.customer.upsert({
      where: { email: 'john.doe@example.com' },
      update: {},
      create: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        company: 'Acme Corporation',
        position: 'CEO',
        address: '123 Business St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        status: 'ACTIVE',
        monthlyIncome: 15000.00,
        annualIncome: 180000.00,
        additionalIncome: 50000.00,
        notes: 'High-value customer, interested in tech solutions.',
      },
    })

    await prisma.customer.upsert({
      where: { email: 'sarah.wilson@techcorp.com' },
      update: {},
      create: {
        firstName: 'Sarah',
        lastName: 'Wilson',
        email: 'sarah.wilson@techcorp.com',
        phone: '+1 (555) 987-6543',
        company: 'TechCorp Inc.',
        position: 'CTO',
        address: '456 Innovation Ave',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94105',
        country: 'United States',
        status: 'PROSPECT',
        monthlyIncome: 12000.00,
        annualIncome: 144000.00,
        additionalIncome: 30000.00,
        notes: 'Evaluating our web development services.',
      },
    })

    console.log('✅ Created sample customers')

    // Create some sample calendar events
    const customers = await prisma.customer.findMany()
    if (customers.length > 0) {
      await prisma.calendarEvent.create({
        data: {
          title: 'Product Demo - MacBook Pro',
          description: 'Demonstrate MacBook Pro features and capabilities',
          startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
          endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000), // +1 hour
          eventType: 'DEMO',
          status: 'SCHEDULED',
          customerId: customers[0].id,
        },
      })

      console.log('✅ Created sample calendar event')
    }

    // Create some sample interactions
    if (customers.length > 0) {
      await prisma.interaction.create({
        data: {
          customerId: customers[0].id,
          type: 'EMAIL',
          subject: 'Welcome to Thad\'s CRM',
          description: 'Initial welcome email sent to new customer',
          status: 'COMPLETED',
          priority: 'MEDIUM',
        },
      })

      console.log('✅ Created sample interaction')
    }

    console.log('🎉 Seed completed successfully!')

  } catch (error) {
    console.error('❌ Error during seed:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
