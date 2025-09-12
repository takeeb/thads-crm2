

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProductForm } from './product-form'
import { ProductCategories } from './product-categories'
import { useToast } from '@/hooks/use-toast'
import { 
  Package, 
  Search, 
  Plus,
  Filter,
  DollarSign,
  Edit,
  Trash2,
  Tag,
  Folder,
  Settings,
  Users
} from 'lucide-react'

interface ProductCategory {
  id: string
  name: string
  color: string
  description?: string
}

interface Product {
  id: string
  name: string
  description?: string
  sku?: string
  price?: number
  cost?: number
  tags: string[]
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED'
  categoryId?: string
  category?: ProductCategory
  _count: {
    customerAllocations: number
    interactions: number
    files: number
  }
  createdAt: string
  updatedAt: string
}

interface ProductStats {
  totalProducts: number
  activeProducts: number
  categorizedProducts: number
  totalValue: number
}

interface ProductsContentProps {
  showAddForm?: boolean
  onFormClose?: () => void
}

export function ProductsContent({ showAddForm = false, onFormClose }: ProductsContentProps) {
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [stats, setStats] = useState<ProductStats>({
    totalProducts: 0,
    activeProducts: 0,
    categorizedProducts: 0,
    totalValue: 0,
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [activeTab, setActiveTab] = useState('products')
  const [error, setError] = useState<string | null>(null)

  // Fetch products with better error handling
  const fetchProducts = async () => {
    try {
      setError(null)
      const params = new URLSearchParams()
      if (searchQuery?.trim()) params.append('search', searchQuery.trim())
      if (categoryFilter && categoryFilter !== 'all') params.append('categoryId', categoryFilter)
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter)

      const response = await fetch(`/api/products?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`)
      }
      
      const data = await response.json()
      
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid response data format')
      }
      
      const productList = Array.isArray(data.products) ? data.products : []
      setProducts(productList)
      
      // Calculate stats safely
      const totalProducts = productList.length || 0
      const activeProducts = productList.filter((p: Product) => p?.status === 'ACTIVE').length || 0
      const categorizedProducts = productList.filter((p: Product) => p?.categoryId).length || 0
      const totalValue = productList.reduce((sum: number, p: Product) => {
        const price = p?.price ? parseFloat(String(p.price)) : 0
        return sum + (isNaN(price) ? 0 : price)
      }, 0) || 0

      setStats({
        totalProducts,
        activeProducts,
        categorizedProducts,
        totalValue,
      })
    } catch (error: any) {
      console.error('Error fetching products:', error)
      setError(error?.message || 'Failed to fetch products')
      setProducts([])
      setStats({
        totalProducts: 0,
        activeProducts: 0,
        categorizedProducts: 0,
        totalValue: 0,
      })
      toast({
        title: "Error",
        description: error?.message || "Failed to fetch products",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products/categories')
      if (!response.ok) {
        throw new Error(`Failed to fetch categories: ${response.status}`)
      }
      const data = await response.json()
      setCategories(Array.isArray(data.categories) ? data.categories : [])
    } catch (error: any) {
      console.error('Error fetching categories:', error)
      setCategories([])
      toast({
        title: "Warning",
        description: "Failed to fetch product categories",
        variant: "destructive",
      })
    }
  }

  // Delete product
  const deleteProduct = async (productId: string) => {
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error(`Failed to delete product: ${response.status}`)
      }

      toast({
        title: "Success",
        description: "Product deleted successfully",
      })
      
      fetchProducts()
    } catch (error: any) {
      console.error('Error deleting product:', error)
      toast({
        title: "Error",
        description: error?.message || "Failed to delete product",
        variant: "destructive",
      })
    }
  }

  // Handle form show/hide
  useEffect(() => {
    if (showAddForm) {
      setShowForm(true)
    }
  }, [showAddForm])

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [searchQuery, categoryFilter, statusFilter])

  const handleFormClose = () => {
    setShowForm(false)
    setEditingProduct(null)
    onFormClose?.()
  }

  const handleFormSubmit = () => {
    handleFormClose()
    fetchProducts()
  }

  // Format currency safely
  const formatCurrency = (value?: number) => {
    if (value === null || value === undefined || isNaN(Number(value))) {
      return '$0.00'
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(value))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-red-500 text-lg font-medium">⚠️ Error Loading Products</div>
        <p className="text-muted-foreground text-center max-w-md">{error}</p>
        <Button onClick={() => {
          setLoading(true)
          fetchProducts()
        }} variant="outline">
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Package className="h-8 w-8 text-primary" />
            Products
          </h1>
          <p className="text-muted-foreground">
            Manage your product catalog and inventory
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeProducts} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Folder className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground">
              {stats.categorizedProducts} categorized
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
            <p className="text-xs text-muted-foreground">
              Portfolio value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Allocations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.reduce((sum, p) => sum + (p._count?.customerAllocations || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Customer allocations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value || '')}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                      <SelectItem value="DISCONTINUED">Discontinued</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Products List */}
          {products.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No products found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
                      ? 'Try adjusting your filters or search terms.'
                      : 'Get started by adding your first product.'}
                  </p>
                  {!searchQuery && categoryFilter === 'all' && statusFilter === 'all' && (
                    <Button onClick={() => setShowForm(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                        {product.sku && (
                          <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingProduct(product)
                            setShowForm(true)
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this product?')) {
                              deleteProduct(product.id)
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {product.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={
                            product.status === 'ACTIVE' ? 'default' : 
                            product.status === 'INACTIVE' ? 'secondary' : 
                            'destructive'
                          }
                        >
                          {product.status}
                        </Badge>
                        {product.category && (
                          <Badge variant="outline" style={{ color: product.category.color }}>
                            {product.category.name}
                          </Badge>
                        )}
                      </div>

                      {product.price && (
                        <div className="text-lg font-semibold">
                          {formatCurrency(product.price)}
                        </div>
                      )}

                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{product._count?.customerAllocations || 0} customers</span>
                        <span>{product._count?.interactions || 0} interactions</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="categories">
          <ProductCategories />
        </TabsContent>
      </Tabs>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <ProductForm
              product={editingProduct || undefined}
              onSave={(product) => {
                // Handle the product save
                console.log('Saving product:', product)
                handleFormSubmit()
              }}
              onCancel={handleFormClose}
            />
          </div>
        </div>
      )}
    </div>
  )
}

