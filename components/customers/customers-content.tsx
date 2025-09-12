

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CustomerForm } from './customer-form'
import { useToast } from '@/hooks/use-toast'
import { 
  Users, 
  Search, 
  Plus,
  Filter,
  Mail,
  Phone,
  Building,
  Edit,
  Trash2,
  ArrowUpDown,
  MoreHorizontal,
  Eye
} from 'lucide-react'

interface Customer {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  company?: string
  position?: string
  status: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'CONVERTED' | 'CHURNED'
  createdAt: string
  updatedAt: string
  _count: {
    interactions: number
    calendarEvents: number
    files: number
  }
}

interface CustomerStats {
  totalCustomers: number
  activeCustomers: number
  prospectCustomers: number
  newThisMonth: number
}

interface CustomersContentProps {
  showAddForm?: boolean
  onFormClose?: () => void
}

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

export function CustomersContent({ showAddForm = false, onFormClose }: CustomersContentProps) {
  const { toast } = useToast()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [stats, setStats] = useState<CustomerStats>({
    totalCustomers: 0,
    activeCustomers: 0,
    prospectCustomers: 0,
    newThisMonth: 0,
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)

  // Fetch customers and stats
  const fetchCustomers = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (statusFilter !== 'all') params.append('status', statusFilter)

      const [customersResponse, statsResponse] = await Promise.all([
        fetch(`/api/customers?${params}`),
        fetch('/api/customers/stats')
      ])

      if (customersResponse?.ok && statsResponse?.ok) {
        const customersData = await customersResponse.json()
        const statsData = await statsResponse.json()
        setCustomers(customersData?.customers ?? [])
        setStats(statsData)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch customers",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [searchQuery, statusFilter])

  // Handle external form trigger
  useEffect(() => {
    if (showAddForm) {
      setShowForm(true)
    }
  }, [showAddForm])

  // Handle customer save - FIXED TypeScript typing
  const handleSaveCustomer = async (customerData: CustomerFormData) => {
    await fetchCustomers() // Refresh the list
    setShowForm(false)
    setEditingCustomer(null)
    onFormClose?.()
  }

  // Handle customer delete
  const handleDeleteCustomer = async (customerId: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return

    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
      })

      if (response?.ok) {
        toast({
          title: "Success",
          description: "Customer deleted successfully",
        })
        await fetchCustomers()
      } else {
        throw new Error('Failed to delete customer')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete customer",
        variant: "destructive",
      })
    }
  }

  // Format customer name
  const getCustomerName = (customer: Customer) => 
    `${customer?.firstName ?? ''} ${customer?.lastName ?? ''}`.trim()

  // Get customer initials
  const getCustomerInitials = (customer: Customer) => 
    `${customer?.firstName?.[0] ?? ''}${customer?.lastName?.[0] ?? ''}`.toUpperCase()

  // Get status color
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'default'
      case 'PROSPECT': return 'secondary'
      case 'CONVERTED': return 'default'
      case 'INACTIVE': return 'outline'
      case 'CHURNED': return 'destructive'
      default: return 'secondary'
    }
  }

  if (showForm) {
    return (
      <CustomerForm
        customer={editingCustomer ?? undefined}
        onSave={handleSaveCustomer}
        onCancel={() => {
          setShowForm(false)
          setEditingCustomer(null)
          onFormClose?.()
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-8 w-8" />
            Customers
          </h1>
          <p className="text-muted-foreground">
            Manage your customer relationships and profiles
          </p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search customers by name, email, or company..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="PROSPECT">Prospect</SelectItem>
                <SelectItem value="CONVERTED">Converted</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
                <SelectItem value="CHURNED">Churned</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Customer Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{stats?.totalCustomers ?? 0}</div>
            <div className="text-xs text-green-600">+{stats?.newThisMonth ?? 0} this month</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{stats?.activeCustomers ?? 0}</div>
            <div className="text-xs text-green-600">
              {stats?.totalCustomers ? Math.round((stats?.activeCustomers / stats?.totalCustomers) * 100) : 0}% of total
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Prospects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{stats?.prospectCustomers ?? 0}</div>
            <div className="text-xs text-blue-600">
              {stats?.totalCustomers ? Math.round((stats?.prospectCustomers / stats?.totalCustomers) * 100) : 0}% of total
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{stats?.newThisMonth ?? 0}</div>
            <div className="text-xs text-green-600">Recent additions</div>
          </CardContent>
        </Card>
      </div>

      {/* Customer List */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Directory</CardTitle>
          <CardDescription>
            Complete list of all customers with recent activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-muted-foreground">Loading customers...</div>
            </div>
          ) : customers?.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <div className="text-lg font-medium">No customers found</div>
                <div className="text-muted-foreground mb-4">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Get started by adding your first customer'
                  }
                </div>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Customer
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {customers?.map((customer) => (
                <div key={customer?.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {getCustomerInitials(customer)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">{getCustomerName(customer)}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {customer?.email}
                        </span>
                        {customer?.company && (
                          <span className="flex items-center gap-1">
                            <Building className="h-3 w-3" />
                            {customer?.company}
                          </span>
                        )}
                        {customer?.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {customer?.phone}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                        <span>{customer?._count?.interactions ?? 0} interactions</span>
                        <span>{customer?._count?.calendarEvents ?? 0} events</span>
                        <span>{customer?._count?.files ?? 0} files</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={getStatusVariant(customer?.status)}>
                      {customer?.status?.charAt(0) + customer?.status?.slice(1)?.toLowerCase()}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingCustomer(customer)
                          setShowForm(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCustomer(customer?.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
