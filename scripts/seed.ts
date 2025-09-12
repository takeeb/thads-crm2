
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// Define enums as constants to avoid import issues during build
const CustomerStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE', 
  PROSPECT: 'PROSPECT',
  CONVERTED: 'CONVERTED',
  CHURNED: 'CHURNED'
} as const

const ProductStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  DISCONTINUED: 'DISCONTINUED',
  OUT_OF_STOCK: 'OUT_OF_STOCK'
} as const

const EventType = {
  MEETING: 'MEETING',
  CALL: 'CALL',
  DEMO: 'DEMO',
  FOLLOW_UP: 'FOLLOW_UP',
  PRESENTATION: 'PRESENTATION',
  TRAINING: 'TRAINING',
  OTHER: 'OTHER'
} as const

const InteractionType = {
  EMAIL: 'EMAIL',
  PHONE_CALL: 'PHONE_CALL',
  MEETING: 'MEETING',
  NOTE: 'NOTE',
  TASK: 'TASK',
  FOLLOW_UP: 'FOLLOW_UP',
  DEMO: 'DEMO',
  SUPPORT: 'SUPPORT'
} as const

const InteractionStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  OVERDUE: 'OVERDUE'
} as const

const Priority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT'
} as const

const InsightType = {
  CUSTOMER_BEHAVIOR: 'CUSTOMER_BEHAVIOR',
  SALES_OPPORTUNITY: 'SALES_OPPORTUNITY',
  FOLLOW_UP_REMINDER: 'FOLLOW_UP_REMINDER',
  PRODUCT_RECOMMENDATION: 'PRODUCT_RECOMMENDATION',
  CALENDAR_SUGGESTION: 'CALENDAR_SUGGESTION',
  DATA_ANALYSIS: 'DATA_ANALYSIS'
} as const

async function main() {
  console.log('Starting database seed...')

  // Create test user for authentication
  console.log('Creating test user...')
  try {
    const hashedPassword = await bcrypt.hash('johndoe123', 12)
    await prisma.user.upsert({
      where: { email: 'john@doe.com' },
      update: {},
      create: {
        email: 'john@doe.com',
        password: hashedPassword,
        name: 'John Doe',
      },
    })
    console.log('Test user created successfully')
  } catch (error) {
    console.log('Test user already exists or error occurred')
  }

  // Create product categories first
  console.log('Creating product categories...')
  const categories = [
    {
      name: 'Software',
      description: 'Software solutions and applications',
      color: '#3B82F6',
      isActive: true,
    },
    {
      name: 'Analytics',
      description: 'Business intelligence and reporting tools',
      color: '#8B5CF6',
      isActive: true,
    },
    {
      name: 'Development Tools',
      description: 'Development and programming tools',
      color: '#22C55E',
      isActive: true,
    },
    {
      name: 'Security',
      description: 'Cybersecurity and protection solutions',
      color: '#EF4444',
      isActive: true,
    },
    {
      name: 'Productivity',
      description: 'Productivity and collaboration tools',
      color: '#F59E0B',
      isActive: true,
    },
  ]

  const createdCategories = []
  for (const categoryData of categories) {
    try {
      const category = await prisma.productCategory.create({
        data: categoryData,
      })
      createdCategories.push(category)
    } catch (error) {
      console.log(`Category ${categoryData.name} already exists or error occurred`)
      // Try to find existing category
      const existingCategory = await prisma.productCategory.findUnique({
        where: { name: categoryData.name }
      })
      if (existingCategory) createdCategories.push(existingCategory)
    }
  }

  // Sample customers
  const customers = [
    {
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@techcorp.com',
      phone: '+1 (555) 123-4567',
      company: 'TechCorp Inc.',
      position: 'CTO',
      address: '123 Tech Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'USA',
      notes: 'Interested in enterprise solutions. Very technical background.',
      status: CustomerStatus.ACTIVE,
    },
    {
      firstName: 'Sarah',
      lastName: 'Wilson',
      email: 'sarah@designstudio.co',
      phone: '+1 (555) 987-6543',
      company: 'Design Studio Co.',
      position: 'Creative Director',
      address: '456 Design Avenue',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      notes: 'Looking for creative collaboration tools. Budget approved.',
      status: CustomerStatus.PROSPECT,
    },
    {
      firstName: 'Michael',
      lastName: 'Chen',
      email: 'michael.chen@innovate.io',
      phone: '+1 (555) 456-7890',
      company: 'Innovate.io',
      position: 'Product Manager',
      address: '789 Innovation Blvd',
      city: 'Austin',
      state: 'TX',
      zipCode: '73301',
      country: 'USA',
      notes: 'Fast-growing startup. Need scalable solutions.',
      status: CustomerStatus.ACTIVE,
    },
    {
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@consulting.com',
      phone: '+1 (555) 321-9876',
      company: 'Rodriguez Consulting',
      position: 'Founder',
      address: '321 Business Plaza',
      city: 'Miami',
      state: 'FL',
      zipCode: '33101',
      country: 'USA',
      notes: 'Independent consultant. Small but focused needs.',
      status: CustomerStatus.CONVERTED,
    },
    {
      firstName: 'David',
      lastName: 'Thompson',
      email: 'david@globaltech.com',
      phone: '+1 (555) 654-3210',
      company: 'Global Tech Solutions',
      position: 'VP Sales',
      address: '654 Global Way',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'USA',
      notes: 'Large enterprise client. Multiple stakeholders involved.',
      status: CustomerStatus.PROSPECT,
    },
    {
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@startup.co',
      phone: '+1 (555) 789-0123',
      company: 'Anderson Startup Co.',
      position: 'CEO',
      city: 'Denver',
      state: 'CO',
      zipCode: '80202',
      country: 'USA',
      notes: 'Early stage startup. Price sensitive but high potential.',
      status: CustomerStatus.ACTIVE,
    },
  ]

  // Sample products
  const products = [
    {
      name: 'CRM Pro Suite',
      description: 'Enterprise-grade customer relationship management platform',
      categoryId: createdCategories.find(c => c.name === 'Software')?.id,
      sku: 'CRM-PRO-001',
      price: 299.99,
      cost: 89.99,
      specifications: {
        users: 'Unlimited',
        storage: '1TB',
        integrations: '500+',
        support: '24/7',
      },
      status: ProductStatus.ACTIVE,
    },
    {
      name: 'Analytics Dashboard',
      description: 'Advanced business intelligence and reporting tool',
      categoryId: createdCategories.find(c => c.name === 'Analytics')?.id,
      sku: 'ANALYTICS-001',
      price: 199.99,
      cost: 59.99,
      specifications: {
        dashboards: 'Custom',
        data_sources: '50+',
        real_time: true,
        api_access: true,
      },
      status: ProductStatus.ACTIVE,
    },
    {
      name: 'Mobile App Builder',
      description: 'No-code mobile application development platform',
      categoryId: createdCategories.find(c => c.name === 'Development Tools')?.id,
      sku: 'MOBILE-BUILDER-001',
      price: 149.99,
      cost: 44.99,
      specifications: {
        platforms: ['iOS', 'Android'],
        templates: '100+',
        integrations: '200+',
        publishing: 'Automated',
      },
      status: ProductStatus.ACTIVE,
    },
    {
      name: 'Security Suite',
      description: 'Comprehensive cybersecurity solution for businesses',
      categoryId: createdCategories.find(c => c.name === 'Security')?.id,
      sku: 'SECURITY-001',
      price: 399.99,
      cost: 119.99,
      specifications: {
        threat_detection: 'AI-powered',
        compliance: 'SOC2, GDPR',
        monitoring: '24/7',
        response: 'Automated',
      },
      status: ProductStatus.ACTIVE,
    },
    {
      name: 'Collaboration Hub',
      description: 'Team productivity and collaboration platform',
      categoryId: createdCategories.find(c => c.name === 'Productivity')?.id,
      sku: 'COLLAB-001',
      price: 99.99,
      cost: 29.99,
      specifications: {
        team_size: 'Unlimited',
        file_sharing: '10GB',
        video_calls: 'HD quality',
        integrations: '100+',
      },
      status: ProductStatus.ACTIVE,
    },
  ]

  // Create customers
  console.log('Creating customers...')
  for (const customerData of customers) {
    try {
      await prisma.customer.create({
        data: customerData,
      })
    } catch (error) {
      console.log(`Customer ${customerData.email} already exists or error occurred`)
    }
  }

  // Create products
  console.log('Creating products...')
  for (const productData of products) {
    try {
      await prisma.product.create({
        data: productData,
      })
    } catch (error) {
      console.log(`Product ${productData.name} already exists or error occurred`)
    }
  }

  // Create some calendar events
  console.log('Creating calendar events...')
  const allCustomers = await prisma.customer.findMany()
  
  if (allCustomers?.length > 0) {
    const now = new Date()
    const events = [
      {
        title: 'Product Demo - CRM Pro Suite',
        description: 'Demonstration of enterprise features',
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
        endTime: new Date(now.getTime() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000), // +1 hour
        location: 'Video Conference',
        eventType: EventType.DEMO,
        customerId: allCustomers[0]?.id,
      },
      {
        title: 'Follow-up Call',
        description: 'Discuss pricing and implementation timeline',
        startTime: new Date(now.getTime() + 48 * 60 * 60 * 1000), // Day after tomorrow
        endTime: new Date(now.getTime() + 48 * 60 * 60 * 1000 + 30 * 60 * 1000), // +30 minutes
        eventType: EventType.CALL,
        customerId: allCustomers[1]?.id,
      },
      {
        title: 'Contract Review Meeting',
        description: 'Review contract terms and finalize agreement',
        startTime: new Date(now.getTime() + 72 * 60 * 60 * 1000), // 3 days from now
        endTime: new Date(now.getTime() + 72 * 60 * 60 * 1000 + 90 * 60 * 1000), // +1.5 hours
        location: 'Client Office',
        eventType: EventType.MEETING,
        customerId: allCustomers[3]?.id,
      },
    ]

    for (const eventData of events) {
      try {
        await prisma.calendarEvent.create({
          data: eventData,
        })
      } catch (error) {
        console.log(`Calendar event already exists or error occurred`)
      }
    }
  }

  // Create some interactions
  console.log('Creating interactions...')
  if (allCustomers?.length > 0) {
    const interactions = [
      {
        customerId: allCustomers[0]?.id,
        type: InteractionType.EMAIL,
        subject: 'Welcome to our CRM platform',
        description: 'Sent welcome email with onboarding materials',
        status: InteractionStatus.COMPLETED,
        priority: Priority.MEDIUM,
      },
      {
        customerId: allCustomers[1]?.id,
        type: InteractionType.PHONE_CALL,
        subject: 'Initial consultation call',
        description: 'Discussed business requirements and pain points',
        status: InteractionStatus.COMPLETED,
        priority: Priority.HIGH,
      },
      {
        customerId: allCustomers[2]?.id,
        type: InteractionType.DEMO,
        subject: 'Product demonstration',
        description: 'Showed key features of our analytics platform',
        status: InteractionStatus.IN_PROGRESS,
        priority: Priority.HIGH,
      },
      {
        customerId: allCustomers[3]?.id,
        type: InteractionType.MEETING,
        subject: 'Contract negotiation',
        description: 'Negotiated pricing and terms for enterprise plan',
        status: InteractionStatus.COMPLETED,
        priority: Priority.URGENT,
        completedAt: new Date(),
      },
    ]

    for (const interactionData of interactions) {
      try {
        await prisma.interaction.create({
          data: interactionData,
        })
      } catch (error) {
        console.log(`Interaction already exists or error occurred`)
      }
    }
  }

  // Create some AI insights
  console.log('Creating AI insights...')
  const insights = [
    {
      type: InsightType.FOLLOW_UP_REMINDER,
      title: 'Follow up with John Smith',
      description: 'Customer showed high interest in enterprise features but hasn\'t responded to recent emails. Suggest scheduling a follow-up call.',
      priority: Priority.HIGH,
      actionRequired: true,
    },
    {
      type: InsightType.SALES_OPPORTUNITY,
      title: 'Upsell opportunity detected',
      description: 'Sarah Wilson\'s company has grown 50% this quarter. They might need additional licenses.',
      priority: Priority.MEDIUM,
      actionRequired: true,
    },
    {
      type: InsightType.CUSTOMER_BEHAVIOR,
      title: 'Usage pattern analysis',
      description: 'Michael Chen\'s team is using 90% of their current plan capacity. Proactive upgrade conversation recommended.',
      priority: Priority.MEDIUM,
      actionRequired: false,
    },
  ]

  for (const insightData of insights) {
    try {
      await prisma.aIInsight.create({
        data: insightData,
      })
    } catch (error) {
      console.log(`AI Insight already exists or error occurred`)
    }
  }

  console.log('Database seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

