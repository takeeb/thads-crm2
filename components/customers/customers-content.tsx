

'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Users, TrendingUp, Clock, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CustomersTable } from './customers-table'
import { CustomerForm } from './customer-form'
import { CustomerDetails } from './customer-details'
import useSWR from 'swr'
import { toast } from 'sonner'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface CustomerFormData {
  firstName: string
  lastName: string
  alias?: string
  email: string
  phone?: string
  company?: string
  position?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  notes?: string
  status: string
  monthlyIncome?: number
  annualIncome?: number
  additionalIncome?: number
}

interface Customer {
  id: string
  firstName: string
  lastName: string
  alias?: string
  email: string
  phone?: string
  company?: string
  position?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  notes?: string
  status: string
  monthlyIncome?: number
  annualIncome?: number
  additionalIncome?: number
  createdAt: string
  updatedAt: string
  interactions?: any[]
  calendarEvents?: any[]
  files?: any[]
  productAllocations?: any[]
  _count?: {
    interactions: number
    calendarEvents: number
    files: number
  }
}

interface CustomerStats {
  totalCustomers: number
  customersByStatus: Record<string, number>
  recentCustomers: Customer[]
  totalInteractions: number
  interactionsByType: Record<string, number>
  totalRevenue: number
  monthlyCustomers: Record<string, number>
}

export function CustomersContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCustomerForm, setShowCustomerForm] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [showCustomerDetails, setShowCustomerDetails] = useState(false)

  // Fetch customers with search and filter
  const customersQuery = `search=${encodeURIComponent(searchQuery)}&status=${statusFilter}`
  const { data: customersData, error: customersError, mutate: mutateCustomers } = useSWR(
    `/api/customers?${customersQuery}`,
    fetcher
  )

  // Fetch customer statistics
  const { data: statsData, error: statsError } = useSWR('/api/customers/stats', fetcher)

  const customers = customersData || []
  const stats: CustomerStats = statsData || {
    totalCustomers: 0,
    customersByStatus: {},
    recentCustomers: [],
    totalInteractions: 0,
    interactionsByType: {},
    totalRevenue: 0,
    monthlyCustomers: {}
  }

  const handleSaveCustomer = async (customerData: CustomerFormData) => {
    try {
      const method = selectedCustomer ? 'PUT' : 'POST'
      const url = selectedCustomer ? `/api/customers/${selectedCustomer.id}` : '/api/customers'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customerData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save customer')
      }

      await mutateCustomers()
      setShowCustomerForm(false)
      setSelectedCustomer(null)
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save customer'
      throw new Error(errorMessage)
    }
  }

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    setShowCustomerForm(true)
  }

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    setShowCustomerDetails(true)
  }

  const handleDeleteCustomer = async (customerId: string) => {
    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete customer')
      }

      await mutateCustomers()
      toast.success('Customer deleted successfully')
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete customer'
      toast.error(errorMessage)
    }
  }

  const handleAddCustomer = () => {
    setSelectedCustomer(null)
    setShowCustomerForm(true)
  }

  if (customersError) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              Error loading customers: {customersError.message}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Customers',
      value: stats.totalCustomers || 0,
      icon: Users,
      trend: '+12%',
      trendUp: true,
    },
    {
      title: 'Active Customers',
      value: stats.customersByStatus?.ACTIVE || 0,
      icon: TrendingUp,
      trend: '+8%',
      trendUp: true,
    },
    {
      title: 'Total Interactions',
      value: stats.totalInteractions || 0,
      icon: Clock,
      trend: '+23%',
      trendUp: true,
    },
    {
      title: 'Total Revenue',
      value: `$${((stats.totalRevenue || 0) as number).toLocaleString()}`,
      icon: DollarSign,
      trend: '+15%',
      trendUp: true,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                <span className={stat.trendUp ? 'text-green-600' : 'text-red-600'}>
                  {stat.trend}
                </span>{' '}
                from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Customers</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage your customer relationships and data
              </p>
            </div>
            <Button onClick={handleAddCustomer}>
              <Plus className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="PROSPECT">Prospect</SelectItem>
                  <SelectItem value="CONVERTED">Converted</SelectItem>
                  <SelectItem value="CHURNED">Churned</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Customers Table */}
          <CustomersTable
            customers={customers}
            onEdit={handleEditCustomer}
            onView={handleViewCustomer}
            onDelete={handleDeleteCustomer}
          />
        </CardContent>
      </Card>

      {/* Customer Form Modal */}
      {showCustomerForm && (
        <CustomerForm
          isOpen={showCustomerForm}
          onClose={() => {
            setShowCustomerForm(false)
            setSelectedCustomer(null)
          }}
          onSave={handleSaveCustomer}
          customer={selectedCustomer}
        />
      )}

      {/* Customer Details Modal */}
      {showCustomerDetails && selectedCustomer && (
        <CustomerDetails
          customer={selectedCustomer}
          isOpen={showCustomerDetails}
          onClose={() => {
            setShowCustomerDetails(false)
            setSelectedCustomer(null)
          }}
          onEdit={() => {
            setShowCustomerDetails(false)
            setShowCustomerForm(true)
          }}
        />
      )}
    </div>
  )
}
