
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

  // Fetch products
  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (categoryFilter !== 'all') params.append('categoryId', categoryFilter)
      if (statusFilter !== 'all') params.append('status', statusFilter)

      const response = await fetch(`/api/products?${params}`)
      if (response?.ok) {
        const data = await response.json()
        setProducts(data?.products ?? [])
        
        // Calculate stats
        const totalProducts = data?.products?.length ?? 0
        const activeProducts = data?.products?.filter((p: Product) => p?.status === 'ACTIVE')?.length ?? 0
        const categorizedProducts = data?.products?.filter((p: Product) => p?.categoryId)?.length ?? 0
        const totalValue = data?.products?.reduce((sum: number, p: Product) => 
          sum + (p?.price ? parseFloat(p.price.toString()) : 0), 0) ?? 0

        setStats({
          totalProducts,
          activeProducts,
          categorizedProducts,
          totalValue,
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch products",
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
      if (response?.ok) {
        const data = await response.json()
        setCategories(data?.categories ?? [])
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [searchQuery, categoryFilter, statusFilter])

  // Handle external form trigger
  useEffect(() => {
    if (showAddForm) {
      setShowForm(true)
    }
  }, [showAddForm])

  // Handle product save
  const handleSaveProduct = async (productData: any) => {
    await fetchProducts() // Refresh the list
    setShowForm(false)
    setEditingProduct(null)
    onFormClose?.()
  }

  // Handle product delete
  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (!confirm(`Are you sure you want to delete "${productName}"?`)) return

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })

      if (response?.ok) {
        toast({
          title: "Success",
          description: "Product deleted successfully",
        })
        await fetchProducts()
      } else {
        const error = await response.json()
        throw new Error(error?.error ?? 'Failed to delete product')
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to delete product',
        variant: "destructive",
      })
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
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'default'
      case 'INACTIVE': return 'secondary'
      case 'DISCONTINUED': return 'destructive'
      default: return 'secondary'
    }
  }

  if (showForm) {
    return (
      <ProductForm
        product={editingProduct ?? undefined}
        onSave={handleSaveProduct}
        onCancel={() => {
          setShowForm(false)
          setEditingProduct(null)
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
            <Package className="h-8 w-8" />
            Product Catalog
          </h1>
          <p className="text-muted-foreground">
            Manage your product catalog and categories
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setActiveTab('categories')}
            className="flex items-center gap-2"
          >
            <Settings className="h-4 w-4" />
            Manage Categories
          </Button>
          <Button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search products by name, SKU, or description..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: category.color }}
                          ></div>
                          {category.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="DISCONTINUED">Discontinued</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>



          {/* Product List */}
          <Card>
            <CardHeader>
              <CardTitle>Product Catalog</CardTitle>
              <CardDescription>
                Complete product listing with categories and pricing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-muted-foreground">Loading products...</div>
                </div>
              ) : products?.length === 0 ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <div className="text-lg font-medium">No products found</div>
                    <div className="text-muted-foreground mb-4">
                      {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
                        ? 'Try adjusting your search or filters'
                        : 'Get started by adding your first product'
                      }
                    </div>
                    <Button onClick={() => setShowForm(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {products?.map((product) => (
                    <div key={product?.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                          <Package className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium truncate">{product?.name}</h3>
                            {product?.category && (
                              <Badge 
                                variant="outline" 
                                className="flex items-center gap-1"
                                style={{ borderColor: product.category.color }}
                              >
                                <div 
                                  className="w-2 h-2 rounded-full" 
                                  style={{ backgroundColor: product.category.color }}
                                ></div>
                                {product.category.name}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {product?.sku && <span>SKU: {product.sku}</span>}
                            {product?.price && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                {formatCurrency(product.price)}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {product?._count?.customerAllocations ?? 0} allocated
                            </span>
                            {product?.tags?.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                {product.tags.length} tag{product.tags.length !== 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={getStatusVariant(product?.status)}>
                          {product?.status?.charAt(0) + product?.status?.slice(1)?.toLowerCase()}
                        </Badge>
                        <div className="flex items-center gap-1">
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
                            onClick={() => handleDeleteProduct(product?.id, product?.name)}
                            className="text-destructive hover:text-destructive"
                            disabled={product?._count?.customerAllocations > 0}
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
        </TabsContent>

        <TabsContent value="categories">
          <ProductCategories />
        </TabsContent>
      </Tabs>
    </div>
  )
}
