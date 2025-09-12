

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ProductForm } from './product-form'
import { ProductCategories } from './product-categories'
import { useToast } from '@/hooks/use-toast'
import { 
  Package, 
  Search, 
  Plus,
  Filter,
  TrendingUp,
  DollarSign,
  Archive,
  Grid,
  List,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye
} from 'lucide-react'

interface Product {
  id: string
  name: string
  description?: string
  sku?: string
  price?: number
  cost?: number
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED' | 'OUT_OF_STOCK'
  categoryId?: string
  specifications?: Record<string, any>
  createdAt: string
  updatedAt: string
  category?: {
    id: string
    name: string
    color: string
  }
  _count?: {
    customerAllocations: number
    interactions: number
    files: number
  }
}

interface ProductCategory {
  id: string
  name: string
  description?: string
  color: string
  isActive: boolean
  _count?: {
    products: number
  }
}

interface ProductsContentProps {
  showAddForm?: boolean
  onFormClose?: () => void
}

export function ProductsContent({ showAddForm = false, onFormClose }: ProductsContentProps) {
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [showCategories, setShowCategories] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Fetch products and categories
  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (categoryFilter !== 'all') params.append('categoryId', categoryFilter)
      if (statusFilter !== 'all') params.append('status', statusFilter)

      const [productsResponse, categoriesResponse] = await Promise.all([
        fetch(`/api/products?${params}`),
        fetch('/api/products/categories')
      ])

      if (productsResponse?.ok && categoriesResponse?.ok) {
        const productsData = await productsResponse.json()
        const categoriesData = await categoriesResponse.json()
        setProducts(productsData)
        setCategories(categoriesData)
      }
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [searchQuery, categoryFilter, statusFilter])

  // Handle external form trigger
  useEffect(() => {
    if (showAddForm) {
      setShowForm(true)
    }
  }, [showAddForm])

  // Handle product save - CORRECTED: This should accept a Product object, not productData
  // The ProductForm handles the API call internally and passes the saved Product object
  const handleSaveProduct = (savedProduct: Product) => {
    // Refresh the product list after save
    fetchProducts()
    setShowForm(false)
    setEditingProduct(null)
    onFormClose?.()
  }

  // Handle product delete
  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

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
        throw new Error('Failed to delete product')
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete product'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  // Calculate stats
  const stats = {
    totalProducts: products?.length ?? 0,
    activeProducts: products?.filter((p: Product) => p?.status === 'ACTIVE')?.length ?? 0,
    categorizedProducts: products?.filter((p: Product) => p?.categoryId)?.length ?? 0,
    totalValue: products?.reduce((sum: number, p: Product) => 
      sum + ((p?.price ?? 0) * 1), 0
    ) ?? 0,
  }

  // Get status color
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'default'
      case 'INACTIVE': return 'secondary'
      case 'DISCONTINUED': return 'outline'
      case 'OUT_OF_STOCK': return 'destructive'
      default: return 'secondary'
    }
  }

  if (showCategories) {
    return (
      <ProductCategories 
        onBack={() => setShowCategories(false)}
        onCategoriesChange={fetchProducts}
      />
    )
  }

  if (showForm) {
    return (
      <ProductForm
        product={editingProduct ?? undefined}
        categories={categories}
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
            Products
          </h1>
          <p className="text-muted-foreground">
            Manage your product catalog and inventory
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCategories(true)}>
            Categories
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search products by name, description, or SKU..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
              />
            </div>
            <div className="flex gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="DISCONTINUED">Discontinued</SelectItem>
                  <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{stats.totalProducts}</div>
            <div className="text-xs text-green-600">+{stats.categorizedProducts} categorized</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{stats.activeProducts}</div>
            <div className="text-xs text-green-600">
              {stats.totalProducts ? Math.round((stats.activeProducts / stats.totalProducts) * 100) : 0}% of total
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">{categories?.length ?? 0}</div>
            <div className="text-xs text-blue-600">Product categories</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold animate-count-up">${stats.totalValue.toFixed(2)}</div>
            <div className="text-xs text-green-600">Catalog value</div>
          </CardContent>
        </Card>
      </div>

      {/* Products List */}
      <Card>
        <CardHeader>
          <CardTitle>Product Catalog</CardTitle>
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
          ) : viewMode === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {products?.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-all">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium truncate">{product.name}</h3>
                        {product.sku && (
                          <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                        )}
                      </div>
                      <Badge variant={getStatusVariant(product.status)}>
                        {product.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {product.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        {product.price && (
                          <span className="text-lg font-semibold">${product.price}</span>
                        )}
                        {product.category && (
                          <Badge 
                            variant="outline" 
                            className="w-fit text-xs"
                            style={{ color: product.category.color }}
                          >
                            {product.category.name}
                          </Badge>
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
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {products?.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Package className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{product.name}</h3>
                        {product.sku && (
                          <Badge variant="outline" className="text-xs">
                            {product.sku}
                          </Badge>
                        )}
                      </div>
                      {product.description && (
                        <p className="text-sm text-muted-foreground truncate">
                          {product.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                        <span>{product._count?.customerAllocations ?? 0} allocations</span>
                        <span>{product._count?.interactions ?? 0} interactions</span>
                        <span>{product._count?.files ?? 0} files</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {product.price && (
                      <div className="text-right">
                        <div className="text-lg font-semibold">${product.price}</div>
                        {product.cost && (
                          <div className="text-xs text-muted-foreground">
                            Cost: ${product.cost}
                          </div>
                        )}
                      </div>
                    )}
                    {product.category && (
                      <Badge 
                        variant="outline"
                        style={{ color: product.category.color }}
                      >
                        {product.category.name}
                      </Badge>
                    )}
                    <Badge variant={getStatusVariant(product.status)}>
                      {product.status}
                    </Badge>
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
                        onClick={() => handleDeleteProduct(product.id)}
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
