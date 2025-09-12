'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { COUNTRIES } from '@/lib/countries'
import { CustomerProducts } from './customer-products'
import { X, Plus, Save, User, DollarSign, CreditCard } from 'lucide-react'

// CORRECTED: Customer interface that matches the full Customer object returned by API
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
  status: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'CONVERTED' | 'CHURNED'
  monthlyIncome?: number
  annualIncome?: number
  additionalIncome?: number
  createdAt: string
  updatedAt: string
  _count: {
    interactions: number
    calendarEvents: number
    files: number
  }
}

// Form data interface - subset for form editing
interface CustomerFormData {
  id?: string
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
  status?: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'CONVERTED' | 'CHURNED'
  monthlyIncome?: number
  annualIncome?: number
  additionalIncome?: number
}

interface CustomerFormProps {
  customer?: Customer
  onSave: (customer: Customer) => void
  onCancel: () => void
}

export function CustomerForm({ customer, onSave, onCancel }: CustomerFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<CustomerFormData>({
    firstName: customer?.firstName ?? '',
    lastName: customer?.lastName ?? '',
    alias: customer?.alias ?? '',
    email: customer?.email ?? '',
    phone: customer?.phone ?? '',
    company: customer?.company ?? '',
    position: customer?.position ?? '',
    address: customer?.address ?? '',
    city: customer?.city ?? '',
    state: customer?.state ?? '',
    zipCode: customer?.zipCode ?? '',
    country: customer?.country ?? '',
    notes: customer?.notes ?? '',
    status: customer?.status ?? 'ACTIVE',
    monthlyIncome: customer?.monthlyIncome ?? undefined,
    annualIncome: customer?.annualIncome ?? undefined,
    additionalIncome: customer?.additionalIncome ?? undefined,
  })

  // Auto-calculate annual income when monthly income or additional income changes
  React.useEffect(() => {
    if (typeof window !== 'undefined') { // Only run on client side to prevent hydration mismatch
      const monthlyIncome = parseFloat(formData?.monthlyIncome?.toString() ?? '0') || 0
      const additionalIncome = parseFloat(formData?.additionalIncome?.toString() ?? '0') || 0
      const annualBaseIncome = monthlyIncome * 12
      const calculatedAnnual = annualBaseIncome + additionalIncome
      
      setFormData(prev => ({
        ...prev,
        annualIncome: calculatedAnnual > 0 ? calculatedAnnual : undefined
      }))
    }
  }, [formData?.monthlyIncome, formData?.additionalIncome])

  const handleInputChange = (field: keyof CustomerFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e?.target?.value
    if (field === 'monthlyIncome' || field === 'annualIncome' || field === 'additionalIncome') {
      setFormData(prev => ({ ...prev, [field]: value ? parseFloat(value) : undefined }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  const handleStatusChange = (value: string) => {
    setFormData(prev => ({ ...prev, status: value as CustomerFormData['status'] }))
  }

  const handleCountryChange = (value: string) => {
    setFormData(prev => ({ ...prev, country: value === 'no-country' ? '' : value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = customer?.id ? `/api/customers/${customer.id}` : '/api/customers'
      const method = customer?.id ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response?.ok) {
        const error = await response?.json()
        throw new Error(error?.error ?? 'Failed to save customer')
      }

      const savedCustomer = await response?.json() as Customer
      
      toast({
        title: "Success",
        description: `Customer ${customer?.id ? 'updated' : 'created'} successfully`,
      })

      onSave(savedCustomer)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to save customer',
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {customer?.id ? 'Edit Customer' : 'Add New Customer'}
          </CardTitle>
          <CardDescription>
            {customer?.id 
              ? 'Update customer information and details'
              : 'Create a new customer profile with contact information'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-medium mb-4">Basic Information</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData?.firstName}
                    onChange={handleInputChange('firstName')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData?.lastName}
                    onChange={handleInputChange('lastName')}
                    required
                  />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor="alias">Name (Alias)</Label>
                <Input
                  id="alias"
                  placeholder="Preferred name or nickname"
                  value={formData?.alias}
                  onChange={handleInputChange('alias')}
                />
              </div>
            </div>

            <Separator />

            {/* Contact Information */}
            <div>
              <h3 className="text-lg font-medium mb-4">Contact Information</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData?.email}
                    onChange={handleInputChange('email')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData?.phone}
                    onChange={handleInputChange('phone')}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Company Information */}
            <div>
              <h3 className="text-lg font-medium mb-4">Company Information</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData?.company}
                    onChange={handleInputChange('company')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={formData?.position}
                    onChange={handleInputChange('position')}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Address Information */}
            <div>
              <h3 className="text-lg font-medium mb-4">Address Information</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData?.address}
                    onChange={handleInputChange('address')}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData?.city}
                      onChange={handleInputChange('city')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={formData?.state}
                      onChange={handleInputChange('state')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={formData?.zipCode}
                      onChange={handleInputChange('zipCode')}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select value={formData?.country || "no-country"} onValueChange={handleCountryChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-country">No Country Selected</SelectItem>
                      {COUNTRIES?.map((country) => (
                        <SelectItem key={country.code} value={country.name}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* Customer Financials */}
            <div>
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Customer Financials
              </h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="monthlyIncome">Monthly Income</Label>
                  <Input
                    id="monthlyIncome"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData?.monthlyIncome ?? ''}
                    onChange={handleInputChange('monthlyIncome')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="additionalIncome">Additional Income (Bonuses, etc.)</Label>
                  <Input
                    id="additionalIncome"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData?.additionalIncome ?? ''}
                    onChange={handleInputChange('additionalIncome')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="annualIncome">Annual Income (Auto-calculated)</Label>
                  <Input
                    id="annualIncome"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData?.annualIncome ?? ''}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData?.status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="PROSPECT">Prospect</SelectItem>
                  <SelectItem value="CONVERTED">Converted</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="CHURNED">Churned</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData?.notes}
                onChange={handleInputChange('notes')}
                rows={4}
                placeholder="Additional notes about the customer..."
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading} className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                {loading ? 'Saving...' : customer?.id ? 'Update Customer' : 'Create Customer'}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {/* Product Allocation - only show for existing customers */}
      {customer?.id && (
        <CustomerProducts customerId={customer.id} />
      )}
    </div>
  )
}