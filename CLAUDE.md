# CLAUDE.md - AI Assistant Guide for Thad's CRM

> **Last Updated**: 2025-11-14
> **Framework**: Next.js 14.2.28 with App Router
> **Database**: PostgreSQL with Prisma ORM 6.7.0
> **Deployment**: Vercel

## Table of Contents

1. [Project Overview](#project-overview)
2. [Directory Structure](#directory-structure)
3. [Key Development Conventions](#key-development-conventions)
4. [Database Schema Reference](#database-schema-reference)
5. [API Route Patterns](#api-route-patterns)
6. [Component Architecture](#component-architecture)
7. [Common Development Tasks](#common-development-tasks)
8. [Important Files Reference](#important-files-reference)
9. [Technology Stack](#technology-stack)
10. [Environment Setup](#environment-setup)

---

## Project Overview

**Thad's CRM** is a comprehensive Customer Relationship Management system featuring:

- **Customer Management**: Complete CRUD with financial tracking (monthly/annual/additional income)
- **Product Catalog**: Products with categories, SKUs, pricing, and specifications
- **Calendar Integration**: Google Calendar OAuth sync for events and meetings
- **AI Assistant**: Context-aware chat assistant with CRM data integration
- **File Management**: AWS S3 integration for uploads/downloads with presigned URLs
- **Authentication**: NextAuth.js with credential provider and JWT sessions

### Tech Foundation
- **Frontend**: React 18, TypeScript, Next.js 14 App Router
- **UI**: Shadcn/ui (60+ components), Tailwind CSS, Radix UI primitives
- **Backend**: Next.js API routes, Prisma ORM
- **Storage**: AWS S3 for files, PostgreSQL for data
- **Auth**: NextAuth.js with bcrypt password hashing

---

## Directory Structure

```
/home/user/thads-crm2/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes (21 endpoints)
│   │   ├── auth/[...nextauth]/   # NextAuth.js authentication
│   │   ├── signup/               # User registration
│   │   ├── customers/            # Customer CRUD + stats
│   │   │   ├── [id]/             # Single customer operations
│   │   │   │   └── products/     # Customer-product relationships
│   │   │   └── stats/            # Customer statistics
│   │   ├── products/             # Product CRUD
│   │   │   ├── [id]/             # Single product operations
│   │   │   └── categories/       # Category management
│   │   ├── calendar/             # Google Calendar integration
│   │   │   ├── auth/             # OAuth flow
│   │   │   ├── callback/         # OAuth callback
│   │   │   ├── events/           # Event CRUD
│   │   │   ├── status/           # Connection status
│   │   │   └── sync/             # Calendar sync
│   │   ├── ai-assistant/         # AI chat endpoint
│   │   ├── upload/               # S3 file upload
│   │   └── download/             # S3 presigned URL generation
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global Tailwind styles
├── components/                   # React components
│   ├── ui/                       # Shadcn UI primitives (60+)
│   ├── layout/                   # MainLayout wrapper
│   ├── navigation/               # Header, tabs
│   ├── dashboard/                # Dashboard content
│   ├── customers/                # Customer UI
│   ├── products/                 # Product UI
│   ├── calendar/                 # Calendar UI
│   ├── ai-assistant/             # AI chat UI
│   └── theme-provider.tsx        # Dark mode provider
├── lib/                          # Utilities and configs
│   ├── db.ts                     # Prisma client singleton
│   ├── s3.ts                     # S3 operations (upload/download/delete)
│   ├── aws-config.ts             # AWS S3 client initialization
│   ├── google-calendar.ts        # Google Calendar service class
│   ├── utils.ts                  # cn() helper for Tailwind
│   ├── types.ts                  # TypeScript type definitions
│   └── countries.ts              # Countries list
├── hooks/                        # Custom React hooks
│   └── use-toast.ts              # Toast notification hook
├── prisma/                       # Database
│   └── schema.prisma             # Data models
├── scripts/                      # Utilities
│   └── seed.ts                   # Database seeding
└── Configuration files:
    ├── tsconfig.json             # TypeScript config
    ├── tailwind.config.ts        # Tailwind config
    ├── next.config.js            # Next.js config
    ├── components.json           # Shadcn/ui config
    ├── vercel.json               # Deployment config
    └── package.json              # Dependencies
```

---

## Key Development Conventions

### File Naming & Organization

```typescript
// Component files: PascalCase
components/customers/CustomerForm.tsx

// Utility files: kebab-case
lib/google-calendar.ts

// API routes: lowercase folders, route.ts files
app/api/customers/[id]/route.ts

// Client components: Always add directive
'use client'
```

### TypeScript Patterns

```typescript
// Props interfaces - suffix with Props
interface CustomerFormProps {
  customerId?: string
  onSave: (customer: Customer) => void
}

// Entity interfaces - match Prisma models
interface Customer {
  id: string
  firstName: string
  lastName: string
  email: string
  // ... matches prisma/schema.prisma
}

// API response pattern
interface ApiResponse<T> {
  data?: T
  error?: string
  totalCount?: number
  hasMore?: boolean
}
```

### Styling with Tailwind

```typescript
// Use cn() utility for conditional classes
import { cn } from '@/lib/utils'

<div className={cn(
  "base-classes",
  isActive && "active-classes",
  variant === "primary" && "primary-classes"
)} />

// Dark mode classes
<div className="bg-white dark:bg-gray-900" />

// Responsive design - mobile-first
<div className="flex flex-col md:flex-row lg:gap-4" />
```

### State Management Pattern

```typescript
// Object-based state with spread updates
const [formData, setFormData] = useState<CustomerFormData>({
  firstName: '',
  lastName: '',
  email: ''
})

// Update handler
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target
  setFormData(prev => ({ ...prev, [name]: value }))
}
```

### Error Handling

```typescript
// API routes - try-catch with user-friendly messages
try {
  const customer = await prisma.customer.findUnique({ where: { id } })
  if (!customer) {
    return NextResponse.json(
      { error: 'Customer not found' },
      { status: 404 }
    )
  }
  return NextResponse.json({ data: customer })
} catch (error) {
  console.error('Error fetching customer:', error)
  return NextResponse.json(
    { error: 'Failed to fetch customer' },
    { status: 500 }
  )
}

// Check for specific Prisma errors
catch (error: any) {
  if (error.code === 'P2025') {
    return NextResponse.json({ error: 'Record not found' }, { status: 404 })
  }
  throw error
}
```

---

## Database Schema Reference

### Core Models (from `prisma/schema.prisma`)

#### Customer
```prisma
model Customer {
  id                String    @id @default(cuid())
  firstName         String
  lastName          String
  alias             String?
  email             String?   @unique
  phone             String?
  company           String?
  position          String?
  address           String?
  city              String?
  state             String?
  zipCode           String?
  country           String?

  // Financial tracking
  monthlyIncome     Decimal?  @db.Decimal(12, 2)
  annualIncome      Decimal?  @db.Decimal(12, 2)
  additionalIncome  Decimal?  @db.Decimal(12, 2)

  status            CustomerStatus @default(ACTIVE)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  // Relations
  interactions      Interaction[]
  calendarEvents    CalendarEvent[]
  files             CustomerFile[]
  productAllocations CustomerProduct[]
}

enum CustomerStatus {
  ACTIVE
  INACTIVE
  PROSPECT
  CONVERTED
  CHURNED
}
```

#### Product
```prisma
model Product {
  id                String    @id @default(cuid())
  name              String
  description       String?
  sku               String?   @unique
  price             Decimal?  @db.Decimal(10, 2)
  cost              Decimal?  @db.Decimal(10, 2)
  categoryId        String?
  category          ProductCategory? @relation(fields: [categoryId], references: [id])
  specifications    Json?
  status            ProductStatus @default(ACTIVE)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  // Relations
  files             ProductFile[]
  interactions      Interaction[]
  customerAllocations CustomerProduct[]
}

enum ProductStatus {
  ACTIVE
  INACTIVE
  DISCONTINUED
  OUT_OF_STOCK
}
```

#### CustomerProduct (Join Table)
```prisma
model CustomerProduct {
  id            String    @id @default(cuid())
  customerId    String
  customer      Customer  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  productId     String
  product       Product   @relation(fields: [productId], references: [id], onDelete: Cascade)
  quantity      Int       @default(1)
  unitPrice     Decimal?  @db.Decimal(10, 2)
  totalPrice    Decimal?  @db.Decimal(10, 2)
  purchaseDate  DateTime  @default(now())
  notes         String?
  status        String?   @default("active")
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@unique([customerId, productId, purchaseDate])
}
```

#### CalendarEvent
```prisma
model CalendarEvent {
  id              String      @id @default(cuid())
  title           String
  description     String?
  startTime       DateTime
  endTime         DateTime
  location        String?
  eventType       EventType   @default(MEETING)
  status          EventStatus @default(SCHEDULED)
  googleEventId   String?     @unique
  customerId      String?
  customer        Customer?   @relation(fields: [customerId], references: [id])
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
  reminders       EventReminder[]
}

enum EventType {
  MEETING
  CALL
  DEMO
  FOLLOW_UP
  PRESENTATION
  TRAINING
  OTHER
}

enum EventStatus {
  SCHEDULED
  CONFIRMED
  COMPLETED
  CANCELLED
  RESCHEDULED
}
```

#### File Management
```prisma
model FileUpload {
  id                String    @id @default(cuid())
  originalName      String
  fileName          String
  fileSize          BigInt
  mimeType          String
  cloudStoragePath  String
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  customerFiles     CustomerFile[]
  productFiles      ProductFile[]
}

model CustomerFile {
  id          String     @id @default(cuid())
  customerId  String
  customer    Customer   @relation(fields: [customerId], references: [id], onDelete: Cascade)
  fileId      String
  file        FileUpload @relation(fields: [fileId], references: [id], onDelete: Cascade)
  category    String?
  notes       String?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

### Key Relationships

- **Customer** ↔ **Product**: Many-to-many via `CustomerProduct` (allocations)
- **Customer** → **CalendarEvent**: One-to-many (optional customer link)
- **Customer** → **Interaction**: One-to-many
- **Customer** → **CustomerFile**: One-to-many
- **Product** → **ProductCategory**: Many-to-one
- **Product** → **ProductFile**: One-to-many

---

## API Route Patterns

### Standard Route Structure

```typescript
// app/api/[resource]/route.ts
export const dynamic = "force-dynamic" // Disable caching

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

// GET - List with search, filter, pagination
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') ?? ''
  const limit = parseInt(searchParams.get('limit') ?? '50')
  const offset = parseInt(searchParams.get('offset') ?? '0')

  try {
    const items = await prisma.model.findMany({
      where: {
        OR: [
          { field1: { contains: search, mode: 'insensitive' } },
          { field2: { contains: search, mode: 'insensitive' } }
        ]
      },
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' }
    })

    const totalCount = await prisma.model.count({ where: { /* same filter */ } })

    return NextResponse.json({
      data: items,
      totalCount,
      hasMore: offset + limit < totalCount
    })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch items' },
      { status: 500 }
    )
  }
}

// POST - Create new item
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const item = await prisma.model.create({ data: body })
    return NextResponse.json({ data: item }, { status: 201 })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { error: 'Failed to create item' },
      { status: 500 }
    )
  }
}
```

### Dynamic Route Pattern

```typescript
// app/api/[resource]/[id]/route.ts
export const dynamic = "force-dynamic"

// GET single item
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params

  const item = await prisma.model.findUnique({
    where: { id },
    include: { relatedModel: true }
  })

  if (!item) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({ data: item })
}

// PUT update
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params
  const body = await request.json()

  const updated = await prisma.model.update({
    where: { id },
    data: body
  })

  return NextResponse.json({ data: updated })
}

// DELETE
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params

  await prisma.model.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
```

### All Available API Endpoints

| Endpoint | Methods | Purpose |
|----------|---------|---------|
| `/api/customers` | GET, POST | List/create customers with search/filter |
| `/api/customers/[id]` | GET, PUT, DELETE | Single customer operations |
| `/api/customers/[id]/products` | GET | Get customer's products |
| `/api/customers/[id]/products/[productId]` | PUT, DELETE | Manage customer-product allocation |
| `/api/customers/stats` | GET | Customer statistics |
| `/api/products` | GET, POST | List/create products |
| `/api/products/[id]` | GET, PUT, DELETE | Single product operations |
| `/api/products/categories` | GET, POST | List/create categories |
| `/api/products/categories/[id]` | PUT, DELETE | Update/delete category |
| `/api/calendar/events` | GET, POST | List/create events |
| `/api/calendar/auth` | GET | Start Google OAuth flow |
| `/api/calendar/callback` | GET | OAuth callback handler |
| `/api/calendar/status` | GET | Check connection status |
| `/api/calendar/sync` | POST | Sync with Google Calendar |
| `/api/upload` | POST | Upload file to S3 |
| `/api/download` | GET | Get presigned download URL |
| `/api/ai-assistant` | POST | AI chat endpoint |
| `/api/auth/[...nextauth]` | ALL | NextAuth.js handlers |
| `/api/signup` | POST | User registration |

---

## Component Architecture

### Component Types

#### 1. Layout Components (`components/layout/`)
- **MainLayout**: Main app shell with tab navigation
- **Header**: Navigation, search, notifications, theme toggle

#### 2. Feature Components
- **Dashboard**: Stats cards, recent activities, quick actions
- **Customers**: List, form, detail view, product allocations
- **Products**: List, form, categories management
- **Calendar**: Google Calendar integration UI
- **AI Assistant**: Chat interface with message history

#### 3. UI Primitives (`components/ui/`)
60+ Shadcn/ui components including:
- Forms: Input, Textarea, Select, Checkbox, RadioGroup, Switch
- Layout: Card, Separator, Tabs, Accordion
- Dialogs: Dialog, AlertDialog, Popover, Sheet
- Navigation: DropdownMenu, NavigationMenu, Breadcrumb
- Feedback: Toast, Alert, Progress, Badge
- Data: Table, Pagination, Calendar

### Component Patterns

#### Client Component with State
```typescript
'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'

interface Props {
  customerId?: string
  onSave?: () => void
}

export function CustomerForm({ customerId, onSave }: Props) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (customerId) {
      fetchCustomer()
    }
  }, [customerId])

  const fetchCustomer = async () => {
    const response = await fetch(`/api/customers/${customerId}`)
    const { data } = await response.json()
    setFormData(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const method = customerId ? 'PUT' : 'POST'
      const url = customerId ? `/api/customers/${customerId}` : '/api/customers'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) throw new Error('Save failed')

      toast({ title: 'Success', description: 'Customer saved' })
      onSave?.()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Form fields */}
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : 'Save'}
      </Button>
    </form>
  )
}
```

#### Using UI Components
```typescript
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

<Card>
  <CardHeader>
    <CardTitle>Customer Details</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="space-y-4">
      <div>
        <Label htmlFor="firstName">First Name</Label>
        <Input
          id="firstName"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
        />
      </div>

      <div>
        <Label htmlFor="status">Status</Label>
        <Select value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  </CardContent>
</Card>
```

---

## Common Development Tasks

### Adding a New API Endpoint

```bash
# 1. Create route file
mkdir -p app/api/new-resource
touch app/api/new-resource/route.ts

# 2. Implement handlers (see API Route Patterns section)

# 3. Test the endpoint
curl http://localhost:3000/api/new-resource
```

### Adding a New Database Model

```bash
# 1. Edit prisma/schema.prisma
# Add your model definition

# 2. Create migration
npx prisma migrate dev --name add_new_model

# 3. Generate Prisma client
npx prisma generate

# 4. Update lib/types.ts if needed
```

### Creating a New Component

```typescript
// 1. Create file: components/feature/ComponentName.tsx
'use client'

import { useState } from 'react'

interface ComponentNameProps {
  // props
}

export function ComponentName({ }: ComponentNameProps) {
  return (
    <div>
      {/* component JSX */}
    </div>
  )
}

// 2. Import and use in parent component
import { ComponentName } from '@/components/feature/ComponentName'
```

### Adding File Upload Support

```typescript
// 1. In your component
const handleFileUpload = async (file: File, entityId: string, entityType: 'customer' | 'product') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('entityId', entityId)
  formData.append('entityType', entityType)

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  })

  const { data } = await response.json()
  return data // Returns FileUpload record
}

// 2. To download
const downloadFile = async (fileId: string) => {
  const response = await fetch(`/api/download?fileId=${fileId}`)
  const { url } = await response.json()
  window.open(url, '_blank') // Opens presigned URL
}
```

### Working with Google Calendar

```typescript
// 1. Check connection status
const response = await fetch('/api/calendar/status')
const { isConnected } = await response.json()

// 2. Initiate OAuth (if not connected)
window.location.href = '/api/calendar/auth'

// 3. Create event
await fetch('/api/calendar/events', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Meeting',
    startTime: '2025-11-15T10:00:00Z',
    endTime: '2025-11-15T11:00:00Z',
    customerId: 'customer-id-here'
  })
})

// 4. Sync with Google
await fetch('/api/calendar/sync', { method: 'POST' })
```

### Database Queries with Prisma

```typescript
import prisma from '@/lib/db'

// Find with relations
const customer = await prisma.customer.findUnique({
  where: { id: customerId },
  include: {
    productAllocations: {
      include: { product: true }
    },
    calendarEvents: true,
    files: { include: { file: true } }
  }
})

// Search with filters
const customers = await prisma.customer.findMany({
  where: {
    AND: [
      { status: 'ACTIVE' },
      {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      }
    ]
  },
  orderBy: { createdAt: 'desc' },
  take: 50,
  skip: 0
})

// Create with relations
const product = await prisma.product.create({
  data: {
    name: 'New Product',
    sku: 'SKU-001',
    price: 99.99,
    category: {
      connect: { id: categoryId }
    }
  }
})

// Update
await prisma.customer.update({
  where: { id },
  data: {
    status: 'ACTIVE',
    monthlyIncome: 5000.00
  }
})

// Delete (cascades handled in schema)
await prisma.customer.delete({ where: { id } })

// Aggregate
const stats = await prisma.customer.aggregate({
  _sum: { monthlyIncome: true, annualIncome: true },
  _count: true,
  where: { status: 'ACTIVE' }
})
```

### Using Toast Notifications

```typescript
import { toast } from '@/hooks/use-toast'

// Success
toast({
  title: 'Success',
  description: 'Customer saved successfully'
})

// Error
toast({
  title: 'Error',
  description: 'Failed to save customer',
  variant: 'destructive'
})

// With action
toast({
  title: 'Customer deleted',
  description: 'The customer has been removed',
  action: (
    <button onClick={undo}>Undo</button>
  )
})
```

---

## Important Files Reference

### Must-Read Files for Context

| File | Purpose | When to Reference |
|------|---------|-------------------|
| `prisma/schema.prisma` | Database schema | Any DB work, understanding relationships |
| `app/layout.tsx` | Root layout, providers | Theme, global setup |
| `components/layout/main-layout.tsx` | Main app structure | Understanding navigation flow |
| `lib/db.ts` | Prisma singleton | Database queries |
| `lib/s3.ts` | S3 operations | File upload/download |
| `app/api/auth/[...nextauth]/route.ts` | Auth config | Authentication work |
| `tailwind.config.ts` | Tailwind setup | Styling, theme colors |
| `components.json` | Shadcn/ui config | Adding new UI components |

### Configuration Files

```bash
# TypeScript config
tsconfig.json           # Paths: @/* -> ./*

# Tailwind CSS
tailwind.config.ts      # Colors, animations, plugins
postcss.config.js       # PostCSS setup

# Next.js
next.config.js          # Image optimization, ESLint

# Deployment
vercel.json             # Region, API timeout (30s)

# Environment
.env                    # Database, AWS, Auth secrets
```

### Key Library Files

```typescript
// lib/utils.ts - Tailwind class merge
import { cn } from '@/lib/utils'
cn("base-class", condition && "conditional-class")

// lib/db.ts - Prisma client
import prisma from '@/lib/db'

// lib/s3.ts - S3 operations
import { uploadFile, downloadFile, deleteFile } from '@/lib/s3'

// lib/google-calendar.ts - Calendar service
import GoogleCalendarService from '@/lib/google-calendar'
```

---

## Technology Stack

### Core Dependencies

```json
{
  // Framework
  "next": "14.2.28",
  "react": "18.2.0",
  "typescript": "5.2.2",

  // Database & ORM
  "@prisma/client": "6.7.0",
  "prisma": "6.7.0",

  // Authentication
  "next-auth": "4.24.11",
  "@next-auth/prisma-adapter": "1.0.7",
  "bcryptjs": "2.4.3",
  "jsonwebtoken": "9.0.2",

  // UI Components
  "@radix-ui/react-*": "1.x-2.x",  // 20+ primitives
  "lucide-react": "0.446.0",
  "framer-motion": "10.18.0",

  // Styling
  "tailwindcss": "3.3.3",
  "tailwind-merge": "2.5.2",
  "class-variance-authority": "0.7.0",
  "next-themes": "0.3.0",

  // File Storage
  "@aws-sdk/client-s3": "^3.887.0",
  "@aws-sdk/s3-request-presigner": "^3.887.0",

  // External APIs
  "googleapis": "^159.0.0",

  // Forms & Validation
  "react-hook-form": "7.53.0",
  "@hookform/resolvers": "3.9.0",
  "zod": "3.23.8",
  "yup": "1.3.0",

  // Data Fetching
  "@tanstack/react-query": "5.0.0",
  "swr": "2.2.4",

  // Utilities
  "lodash": "4.17.21",
  "date-fns": "3.6.0",
  "dayjs": "1.11.13"
}
```

### Build Tools

```bash
yarn dev          # Development server (localhost:3000)
yarn build        # Production build (with Prisma generate)
yarn start        # Start production server
yarn lint         # ESLint check
npx prisma studio # Database GUI
```

---

## Environment Setup

### Required Environment Variables

```bash
# .env file
DATABASE_URL="postgresql://user:password@host:5432/database"

# NextAuth
NEXTAUTH_SECRET="random-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# AWS S3
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_BUCKET_NAME="your-bucket"
AWS_REGION="us-east-1"
AWS_FOLDER_PREFIX="uploads/"

# Google Calendar (optional)
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"

# AI Assistant (optional)
ABACUSAI_API_KEY="your-api-key"
```

### First-Time Setup

```bash
# 1. Install dependencies
yarn install

# 2. Set up database
npx prisma migrate deploy
npx prisma generate

# 3. (Optional) Seed database
npx prisma db seed

# 4. Start development
yarn dev
```

### Database Migrations

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database (DANGER - deletes all data)
npx prisma migrate reset

# Generate Prisma client (after schema changes)
npx prisma generate
```

---

## Best Practices for AI Assistants

### Before Making Changes

1. **Read the schema**: Check `prisma/schema.prisma` for relationships
2. **Check existing patterns**: Look for similar implementations
3. **Verify environment**: Ensure required env variables exist
4. **Test queries**: Use Prisma Studio to verify data

### When Adding Features

1. **Follow REST conventions**: Use standard HTTP methods
2. **Match naming patterns**: Follow existing file/component naming
3. **Include error handling**: Try-catch with user-friendly messages
4. **Add TypeScript types**: Define interfaces for props and data
5. **Use existing components**: Reuse Shadcn/ui components
6. **Handle loading states**: Show spinners/disabled buttons
7. **Provide feedback**: Use toast notifications

### When Debugging

1. **Check console logs**: API routes log errors to console
2. **Verify Prisma queries**: Use Prisma Studio to inspect data
3. **Test API routes**: Use curl or Postman to isolate issues
4. **Check network tab**: Browser DevTools for API responses
5. **Review recent commits**: `git log` to see recent changes

### Code Quality

1. **Type safety**: Use TypeScript, avoid `any` when possible
2. **Consistent formatting**: Match existing indentation and style
3. **Clear naming**: Use descriptive variable/function names
4. **Comments**: Add comments for complex logic only
5. **DRY principle**: Extract reusable utilities
6. **Accessibility**: Include ARIA labels where needed

---

## Common Gotchas

### Prisma

- **BigInt fields**: `fileSize` is BigInt, convert to string for JSON
- **Decimal fields**: Financial amounts are Decimal, convert to number for math
- **Cascading deletes**: Defined in schema with `onDelete: Cascade`
- **Unique constraints**: Email, SKU, googleEventId have unique constraints

### Next.js

- **Client components**: Add `'use client'` for state/effects/event handlers
- **API caching**: Always use `export const dynamic = "force-dynamic"`
- **Environment**: .env variables must start with `NEXT_PUBLIC_` for client access
- **Image optimization**: Currently disabled in next.config.js

### Authentication

- **Session type**: JWT (not database sessions)
- **Password hashing**: 12 rounds of bcrypt
- **Protected routes**: Check session with `getServerSession()` in API routes

### S3 File Upload

- **File size limit**: 10MB enforced in `/api/upload`
- **Presigned URLs**: 1 hour expiry
- **Path structure**: `${AWS_FOLDER_PREFIX}${entityType}/${entityId}/${filename}`

### Calendar Integration

- **OAuth flow**: Redirects to Google, callback to `/api/calendar/callback`
- **Token storage**: Not implemented - requires user to re-auth each time
- **Sync**: Manual sync via `/api/calendar/sync`, not automatic

---

## Recent Changes & Git Workflow

### Current Branch
```bash
claude/claude-md-mhy3ycggp0ph504s-01VVhKkuyC1kHnM2HAGmotT3
```

### Recent Commits
```
7540e58 - Update route.ts
371e57d - Update api/customers/[id]
bdd2f5e - Update route.ts
4282322 - Create route.ts
e9e1049 - Update route.ts
```

### Git Commands for AI Assistants

```bash
# Check status
git status

# Create commit
git add .
git commit -m "feat: descriptive commit message"

# Push to current branch
git push -u origin <branch-name>

# View recent commits
git log --oneline -10
```

---

## Support & Resources

### Documentation Links

- **Next.js**: https://nextjs.org/docs
- **Prisma**: https://www.prisma.io/docs
- **Shadcn/ui**: https://ui.shadcn.com
- **Tailwind CSS**: https://tailwindcss.com/docs
- **NextAuth.js**: https://next-auth.js.org

### Project-Specific

- **README**: `/README.md` - User-facing documentation
- **Schema**: `/prisma/schema.prisma` - Database structure
- **API Reference**: This file (Common Development Tasks section)

---

## Troubleshooting Guide

### Build Errors

```bash
# Prisma client out of sync
npx prisma generate

# TypeScript errors
yarn build  # Check for type errors

# Module not found
rm -rf node_modules .next
yarn install
```

### Runtime Errors

```bash
# Database connection issues
# Check DATABASE_URL in .env

# AWS S3 errors
# Verify AWS credentials and bucket permissions

# Google Calendar not working
# Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
# Verify OAuth redirect URI in Google Console
```

### Development Tips

```bash
# View database in browser
npx prisma studio

# Check API route directly
curl http://localhost:3000/api/customers

# Test file upload
curl -F "file=@test.pdf" -F "entityId=123" -F "entityType=customer" \
  http://localhost:3000/api/upload
```

---

**End of CLAUDE.md**

> This guide is maintained for AI assistants working on Thad's CRM. Keep it updated when architectural changes occur.
