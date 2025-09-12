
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
  EyeOff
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

export function ProductCategories() {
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
    } catch (error) {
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

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const url = editingCategory?.id ? `/api/products/categories/${editingCategory.id}` : '/api/products/categories'
      const method = editingCategory?.id ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          description,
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
        description: `Category ${editingCategory?.id ? 'updated' : 'created'} successfully`,
      })

      resetForm()
      setShowForm(false)
      fetchCategories()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to save category',
        variant: "destructive",
      })
    } finally {
      setFormLoading(false)
    }
  }

  // Handle edit
  const handleEdit = (category: ProductCategory) => {
    setEditingCategory(category)
    setName(category.name)
    setDescription(category.description || '')
    setColor(category.color)
    setIsActive(category.isActive)
    setShowForm(true)
  }

  // Handle delete
  const handleDelete = async (categoryId: string, categoryName: string) => {
    if (!confirm(`Are you sure you want to delete "${categoryName}" category?`)) return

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
      
      fetchCategories()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message ?? 'Failed to delete category',
        variant: "destructive",
      })
    }
  }

  // Handle form cancel
  const handleCancel = () => {
    resetForm()
    setShowForm(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            Product Categories
          </div>
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2" onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingCategory?.id ? 'Edit Category' : 'Add New Category'}
                </DialogTitle>
                <DialogDescription>
                  {editingCategory?.id 
                    ? 'Update category information'
                    : 'Create a new product category to organize your products'
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Category Name *</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter category name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Category description (optional)"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex gap-2 flex-wrap">
                      {colorOptions.map((colorOption) => (
                        <button
                          key={colorOption}
                          type="button"
                          className={`w-8 h-8 rounded-full border-2 ${
                            color === colorOption ? 'border-foreground' : 'border-border'
                          }`}
                          style={{ backgroundColor: colorOption }}
                          onClick={() => setColor(colorOption)}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="isActive">Active category</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={formLoading}>
                    {formLoading ? 'Saving...' : editingCategory?.id ? 'Update' : 'Create'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription>
          Organize your products with custom categories
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading categories...</div>
          </div>
        ) : categories?.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No categories created yet</p>
            <p className="text-sm">Click "Add Category" to get started</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {categories?.map((category) => (
              <div 
                key={category.id} 
                className={`flex items-center justify-between p-4 border rounded-lg ${
                  category.isActive ? 'bg-background' : 'bg-muted/50'
                } hover:shadow-sm transition-all`}
              >
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: category.color }}
                  ></div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-medium truncate ${!category.isActive ? 'text-muted-foreground' : ''}`}>
                        {category.name}
                      </h3>
                      {!category.isActive && (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="h-3 w-3" />
                      {category._count.products} product{category._count.products !== 1 ? 's' : ''}
                    </div>
                    {category.description && (
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {category.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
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
                    onClick={() => handleDelete(category.id, category.name)}
                    className="text-destructive hover:text-destructive"
                    disabled={category._count.products > 0}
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
  )
}
