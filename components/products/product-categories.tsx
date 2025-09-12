'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
  Folder, 
  Plus, 
  Trash2, 
  Edit, 
  Package,
  Eye,
  EyeOff,
  ArrowLeft
} from 'lucide-react'

interface ProductCategory {
  id: string
  name: string
  description?: string
  color: string
  isActive: boolean
  _count: {
    products: number
  }
}

// CORRECTED: Add interface for component props
interface ProductCategoriesProps {
  onBack: () => void
  onCategoriesChange: () => Promise<void>
}

export function ProductCategories({ onBack, onCategoriesChange }: ProductCategoriesProps) {
  const { toast } = useToast()
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null)
  
  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('#6B7280')
  const [isActive, setIsActive] = useState(true)
  const [formLoading, setFormLoading] = useState(false)

  // Color options
  const colorOptions = [
    '#6B7280', // Gray
    '#EF4444', // Red
    '#F97316', // Orange
    '#EAB308', // Yellow
    '#22C55E', // Green
    '#06B6D4', // Cyan
    '#3B82F6', // Blue
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#F59E0B', // Amber
  ]

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products/categories?includeInactive=true')
      if (response?.ok) {
        const data = await response.json()
        setCategories(data?.categories ?? [])
      }
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: "Failed to fetch categories",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  // Reset form
  const resetForm = () => {
    setName('')
    setDescription('')
    setColor('#6B7280')
    setIsActive(true)
    setEditingCategory(null)
  }

  // Edit category
  const handleEdit = (category: ProductCategory) => {
    setName(category.name)
    setDescription(category.description ?? '')
    setColor(category.color)
    setIsActive(category.isActive)
    setEditingCategory(category)
    setShowForm(true)
  }

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const url = editingCategory 
        ? `/api/products/categories/${editingCategory.id}` 
        : '/api/products/categories'
      
      const method = editingCategory ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          description: description || undefined,
          color,
          isActive,
        }),
      })

      if (!response?.ok) {
        const error = await response?.json()
        throw new Error(error?.error ?? 'Failed to save category')
      }

      toast({
        title: "Success",
        description: `Category ${editingCategory ? 'updated' : 'created'} successfully`,
      })

      // Reset form and refresh
      resetForm()
      setShowForm(false)
      await fetchCategories()
      await onCategoriesChange() // Notify parent to refresh
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save category'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setFormLoading(false)
    }
  }

  // Handle delete
  const handleDelete = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return

    try {
      const response = await fetch(`/api/products/categories/${categoryId}`, {
        method: 'DELETE',
      })

      if (!response?.ok) {
        const error = await response?.json()
        throw new Error(error?.error ?? 'Failed to delete category')
      }

      toast({
        title: "Success",
        description: "Category deleted successfully",
      })

      await fetchCategories()
      await onCategoriesChange() // Notify parent to refresh
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete category'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  // Handle toggle active status
  const handleToggleActive = async (category: ProductCategory) => {
    try {
      const response = await fetch(`/api/products/categories/${category.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...category,
          isActive: !category.isActive,
        }),
      })

      if (!response?.ok) {
        throw new Error('Failed to update category status')
      }

      toast({
        title: "Success",
        description: `Category ${!category.isActive ? 'activated' : 'deactivated'} successfully`,
      })

      await fetchCategories()
      await onCategoriesChange() // Notify parent to refresh
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update category'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Folder className="h-8 w-8" />
              Product Categories
            </h1>
            <p className="text-muted-foreground">
              Organize your products into categories for better management
            </p>
          </div>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setShowForm(true) }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </DialogTitle>
              <DialogDescription>
                Create a new product category to organize your inventory
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Category Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e?.target?.value ?? '')}
                  placeholder="e.g., Electronics, Clothing, Books"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e?.target?.value ?? '')}
                  placeholder="Brief description of this category"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions?.map((colorOption) => (
                    <button
                      key={colorOption}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 ${
                        color === colorOption ? 'border-foreground' : 'border-muted-foreground/20'
                      }`}
                      style={{ backgroundColor: colorOption }}
                      onClick={() => setColor(colorOption)}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e?.target?.checked ?? true)}
                  className="rounded border-input"
                />
                <Label htmlFor="isActive" className="text-sm font-medium">
                  Category is active
                </Label>
              </div>
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowForm(false)}
                  disabled={formLoading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={formLoading || !name.trim()}>
                  {formLoading ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Categories List */}
      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>
            Manage and organize your product categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-muted-foreground">Loading categories...</div>
            </div>
          ) : categories?.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <div className="text-lg font-medium">No categories found</div>
                <div className="text-muted-foreground mb-4">
                  Create your first product category to get started
                </div>
                <Button onClick={() => { resetForm(); setShowForm(true) }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {categories?.map((category) => (
                <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all">
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: category.color }}
                    />
                    <div>
                      <h3 className="font-medium flex items-center gap-2">
                        {category.name}
                        {!category.isActive && (
                          <Badge variant="outline" className="text-xs">
                            Inactive
                          </Badge>
                        )}
                      </h3>
                      {category.description && (
                        <p className="text-sm text-muted-foreground">
                          {category.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {category._count?.products ?? 0} products
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(category)}
                      title={category.isActive ? 'Deactivate category' : 'Activate category'}
                    >
                      {category.isActive ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(category)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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