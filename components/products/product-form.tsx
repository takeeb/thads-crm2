
'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { X, Plus, Save, Package, DollarSign, Tag } from 'lucide-react'

interface ProductCategory {
  id: string
  name: string
  color: string
  description?: string
}

interface ProductFile {
  fileName: string
  cloud_storage_path: string
}

interface Product {
  id?: string
  name: string
  description?: string
  categoryId?: string
  sku?: string
  price?: number
  cost?: number
  specifications?: any
  status?: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED'
  category?: ProductCategory
  files?: ProductFile[]
}

interface ProductFormProps {
  product?: Product
  onSave: (product: Product) => void
  onCancel: () => void
}

export function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [formData, setFormData] = useState<Product>({
    name: product?.name ?? '',
    description: product?.description ?? '',
    categoryId: product?.categoryId ?? '',
    sku: product?.sku ?? '',
    price: product?.price ?? undefined,
    cost: product?.cost ?? undefined,
    specifications: product?.specifications ?? {},
    status: product?.status ?? 'ACTIVE',
    files: product?.files ?? [],
  })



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
    fetchCategories()
  }, [])

  const handleInputChange = (field: keyof Product) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e?.target?.value
    if (field === 'price' || field === 'cost') {
      setFormData(prev => ({ ...prev, [field]: value ? parseFloat(value) : undefined }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  const handleStatusChange = (value: string) => {
    setFormData(prev => ({ ...prev, status: value as Product['status'] }))
  }

  const handleCategoryChange = (value: string) => {
    setFormData(prev => ({ ...prev, categoryId: value === 'no-category' ? '' : value }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setLoading(true)
    try {
      const uploadedFiles: ProductFile[] = []
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (file.type !== 'application/pdf') {
          toast({
            title: 'Invalid file type',
            description: `${file.name} is not a PDF file`,
            variant: 'destructive',
          })
          continue
        }

        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const result = await response.json()
          uploadedFiles.push({
            fileName: file.name,
            cloud_storage_path: result.cloud_storage_path
          })
        } else {
          toast({
            title: 'Upload failed',
            description: `Failed to upload ${file.name}`,
            variant: 'destructive',
          })
        }
      }

      if (uploadedFiles.length > 0) {
        setFormData(prev => ({
          ...prev,
          files: [...(prev.files || []), ...uploadedFiles]
        }))
        toast({
          title: 'Files uploaded',
          description: `${uploadedFiles.length} file(s) uploaded successfully`,
        })
      }
    } catch (error) {
      toast({
        title: 'Upload error',
        description: 'An error occurred while uploading files',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      // Clear the input
      e.target.value = ''
    }
  }

  const handleDownloadFile = async (cloudStoragePath: string) => {
    try {
      const response = await fetch(`/api/download?key=${encodeURIComponent(cloudStoragePath)}`)
      if (response.ok) {
        const result = await response.json()
        window.open(result.downloadUrl, '_blank')
      } else {
        toast({
          title: 'Download failed',
          description: 'Failed to generate download link',
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Download error',
        description: 'An error occurred while downloading the file',
        variant: 'destructive',
      })
    }
  }

  const handleRemoveFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files?.filter((_, i) => i !== index) || []
    }))
  }



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = product?.id ? `/api/products/${product.id}` : '/api/products'
      const method = product?.id ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          categoryId: formData.categoryId || null,
        }),
      })

      if (!response?.ok) {
        const error = await response?.json()
        throw new Error(error?.error ?? 'Failed to save product')
      }

      const savedProduct = await response?.json()
      
      toast({
        title: "Success",
        description: `Product ${product?.id ? 'updated' : 'created'} successfully`,
      })

      onSave(savedProduct)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to save product',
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
            <Package className="h-5 w-5" />
            {product?.id ? 'Edit Product' : 'Add New Product'}
          </CardTitle>
          <CardDescription>
            {product?.id 
              ? 'Update product information and details'
              : 'Create a new product in your catalog'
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
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData?.name}
                    onChange={handleInputChange('name')}
                    placeholder="Enter product name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={formData?.sku}
                    onChange={handleInputChange('sku')}
                    placeholder="Product SKU (optional)"
                  />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData?.description}
                  onChange={handleInputChange('description')}
                  rows={3}
                  placeholder="Product description..."
                />
              </div>
            </div>

            <Separator />

            {/* Category and Pricing */}
            <div>
              <h3 className="text-lg font-medium mb-4">Category & Pricing</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={formData?.categoryId || "no-category"} onValueChange={handleCategoryChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-category">No Category</SelectItem>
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
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Selling Price</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="pl-10"
                      value={formData?.price ?? ''}
                      onChange={handleInputChange('price')}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cost">Cost Price</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="cost"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="pl-10"
                      value={formData?.cost ?? ''}
                      onChange={handleInputChange('cost')}
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Status */}
            <div>
              <h3 className="text-lg font-medium mb-4">Status</h3>
              <div className="space-y-2">
                <Label>Product Status</Label>
                <Select value={formData?.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="DISCONTINUED">Discontinued</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Product Uploads */}
            <div>
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Product Uploads (PDFs)
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productFile">Upload PDF Files</Label>
                  <Input
                    id="productFile"
                    type="file"
                    accept=".pdf"
                    multiple
                    onChange={handleFileUpload}
                    className="cursor-pointer"
                  />
                  <p className="text-sm text-muted-foreground">
                    Upload PDF files related to this product (manuals, specifications, etc.)
                  </p>
                </div>
                
                {/* Display existing files */}
                {formData?.files && formData.files.length > 0 && (
                  <div className="space-y-2">
                    <Label>Uploaded Files</Label>
                    <div className="space-y-2">
                      {formData.files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 border rounded">
                          <span className="text-sm">{file.fileName}</span>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadFile(file.cloud_storage_path)}
                            >
                              Download
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveFile(index)}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading} className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                {loading ? 'Saving...' : product?.id ? 'Update Product' : 'Create Product'}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
