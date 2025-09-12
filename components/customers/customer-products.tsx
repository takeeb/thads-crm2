
'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  Package, 
  Plus, 
  Trash2, 
  Edit, 
  DollarSign, 
  Calendar,
  ShoppingCart 
} from 'lucide-react'

interface Product {
  id: string
  name: string
  description?: string
  price?: number
  sku?: string
}

interface CustomerProduct {
  id: string
  productId: string
  quantity: number
  unitPrice?: number
  totalPrice?: number
  purchaseDate?: string
  notes?: string
  status: string
  product: Product
}

interface CustomerProductsProps {
  customerId: string
}

export function CustomerProducts({ customerId }: CustomerProductsProps) {
  const { toast } = useToast()
  const [customerProducts, setCustomerProducts] = useState<CustomerProduct[]>([])
  const [availableProducts, setAvailableProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  
  // Form state for adding/editing products
  const [selectedProductId, setSelectedProductId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [unitPrice, setUnitPrice] = useState<number | undefined>(undefined)
  const [purchaseDate, setPurchaseDate] = useState('')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState('purchased')

  // Fetch customer products
  const fetchCustomerProducts = async () => {
    try {
      const response = await fetch(`/api/customers/${customerId}/products`)
      if (response?.ok) {
        const data = await response.json()
        setCustomerProducts(data?.customerProducts ?? [])
      }
    } catch (error) {
      console.error('Failed to fetch customer products:', error)
    }
  }

  // Fetch available products
  const fetchAvailableProducts = async () => {
    try {
      const response = await fetch('/api/products')
      if (response?.ok) {
        const data = await response.json()
        setAvailableProducts(data?.products ?? [])
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }

  useEffect(() => {
    if (customerId) {
      fetchCustomerProducts()
      fetchAvailableProducts()
    }
  }, [customerId])

  // Handle adding a product
  const handleAddProduct = async () => {
    if (!selectedProductId) {
      toast({
        title: "Error",
        description: "Please select a product",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const selectedProduct = availableProducts.find(p => p.id === selectedProductId)
      const calculatedUnitPrice = unitPrice ?? selectedProduct?.price ?? 0
      const calculatedTotalPrice = calculatedUnitPrice * quantity

      const response = await fetch(`/api/customers/${customerId}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: selectedProductId,
          quantity,
          unitPrice: calculatedUnitPrice,
          totalPrice: calculatedTotalPrice,
          purchaseDate: purchaseDate || null,
          notes,
          status,
        }),
      })

      if (response?.ok) {
        toast({
          title: "Success",
          description: "Product allocated successfully",
        })
        
        // Reset form
        setSelectedProductId('')
        setQuantity(1)
        setUnitPrice(undefined)
        setPurchaseDate('')
        setNotes('')
        setStatus('purchased')
        setShowAddDialog(false)
        
        // Refresh the list
        fetchCustomerProducts()
      } else {
        const error = await response.json()
        throw new Error(error?.error ?? 'Failed to allocate product')
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to allocate product',
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Handle removing a product
  const handleRemoveProduct = async (customerProductId: string) => {
    if (!confirm('Are you sure you want to remove this product allocation?')) return

    try {
      const response = await fetch(`/api/customers/${customerId}/products/${customerProductId}`, {
        method: 'DELETE',
      })

      if (response?.ok) {
        toast({
          title: "Success",
          description: "Product allocation removed",
        })
        fetchCustomerProducts()
      } else {
        throw new Error('Failed to remove product')
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to remove product',
        variant: "destructive",
      })
    }
  }

  // Handle product selection change
  const handleProductSelect = (productId: string) => {
    setSelectedProductId(productId)
    const selectedProduct = availableProducts.find(p => p.id === productId)
    if (selectedProduct?.price) {
      setUnitPrice(selectedProduct.price)
    }
  }

  // Format currency
  const formatCurrency = (amount: number | undefined | null) => {
    if (!amount) return '$0.00'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'purchased': return 'default'
      case 'returned': return 'destructive'
      case 'warranty': return 'secondary'
      case 'pending': return 'outline'
      default: return 'secondary'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Allocated Products
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Allocate Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Allocate Product to Customer</DialogTitle>
                <DialogDescription>
                  Assign a product to this customer with purchase details.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="product">Product *</Label>
                  <Select value={selectedProductId} onValueChange={handleProductSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a product" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableProducts?.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} {product.sku && `(${product.sku})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unitPrice">Unit Price</Label>
                    <Input
                      id="unitPrice"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={unitPrice ?? ''}
                      onChange={(e) => setUnitPrice(e.target.value ? parseFloat(e.target.value) : undefined)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchaseDate">Purchase Date</Label>
                  <Input
                    id="purchaseDate"
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="purchased">Purchased</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="returned">Returned</SelectItem>
                      <SelectItem value="warranty">Under Warranty</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input
                    id="notes"
                    placeholder="Additional notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddProduct} disabled={loading}>
                  {loading ? 'Adding...' : 'Allocate Product'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription>
          Products purchased or allocated to this customer
        </CardDescription>
      </CardHeader>
      <CardContent>
        {customerProducts?.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No products allocated yet</p>
            <p className="text-sm">Click "Allocate Product" to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {customerProducts?.map((customerProduct) => (
              <div key={customerProduct.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{customerProduct?.product?.name}</h4>
                    <Badge variant={getStatusColor(customerProduct?.status)}>
                      {customerProduct?.status?.charAt(0)?.toUpperCase() + customerProduct?.status?.slice(1)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Qty: {customerProduct?.quantity}</span>
                    {customerProduct?.unitPrice && (
                      <span>{formatCurrency(customerProduct?.unitPrice)} each</span>
                    )}
                    {customerProduct?.totalPrice && (
                      <span className="font-medium text-foreground">
                        Total: {formatCurrency(customerProduct?.totalPrice)}
                      </span>
                    )}
                    {customerProduct?.purchaseDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(customerProduct.purchaseDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {customerProduct?.notes && (
                    <p className="text-sm text-muted-foreground mt-1">{customerProduct?.notes}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveProduct(customerProduct?.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
