
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Bell, 
  Settings, 
  Moon, 
  Sun,
  Menu,
  X
} from 'lucide-react'
import { useTheme } from 'next-themes'

interface HeaderProps {
  currentTab: string
  onTabChange: (tab: string) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'customers', label: 'Customers', icon: '👥' },
  { id: 'products', label: 'Products', icon: '📦' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'ai-assistant', label: 'AI Assistant', icon: '🤖' },
]

export function Header({ currentTab, onTabChange, sidebarOpen, setSidebarOpen }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const { theme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="mr-2 lg:hidden"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>

        {/* Logo */}
        <div className="flex items-center space-x-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            T
          </div>
          <span className="hidden font-semibold sm:inline-block">
            Thad's CRM
          </span>
        </div>

        {/* Navigation Tabs - Desktop */}
        <nav className="hidden lg:flex mx-6 space-x-1">
          {tabs?.map((tab) => (
            <Button
              key={tab?.id}
              variant={currentTab === tab?.id ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange?.(tab?.id)}
              className="relative"
            >
              <span className="mr-2">{tab?.icon}</span>
              {tab?.label}
              {currentTab === tab?.id && (
                <div className="absolute -bottom-1 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary" />
              )}
            </Button>
          ))}
        </nav>

        {/* Search */}
        <div className="relative flex-1 max-w-md mx-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search customers, products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
            className="pl-10 pr-4"
          />
        </div>

        {/* Right side actions */}
        <div className="flex items-center space-x-2">
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              3
            </Badge>
          </Button>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* Settings */}
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {sidebarOpen && (
        <div className="lg:hidden border-t bg-background">
          <nav className="container py-4">
            <div className="grid grid-cols-2 gap-2">
              {tabs?.map((tab) => (
                <Button
                  key={tab?.id}
                  variant={currentTab === tab?.id ? "default" : "ghost"}
                  size="sm"
                  onClick={() => {
                    onTabChange?.(tab?.id)
                    setSidebarOpen(false)
                  }}
                  className="justify-start"
                >
                  <span className="mr-2">{tab?.icon}</span>
                  {tab?.label}
                </Button>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
