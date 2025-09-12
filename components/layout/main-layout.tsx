
'use client'

import { useState } from 'react'
import { Header } from '@/components/navigation/header'
import { DashboardContent } from '@/components/dashboard/dashboard-content'
import { CustomersContent } from '@/components/customers/customers-content'
import { ProductsContent } from '@/components/products/products-content'
import { CalendarContent } from '@/components/calendar/calendar-content'
import { AIAssistantContent } from '@/components/ai-assistant/ai-assistant-content'

export function MainLayout() {
  const [currentTab, setCurrentTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showCustomerForm, setShowCustomerForm] = useState(false)
  const [showProductForm, setShowProductForm] = useState(false)

  // Navigation functions that can trigger forms
  const navigateToAddCustomer = () => {
    setCurrentTab('customers')
    setShowCustomerForm(true)
  }

  const navigateToAddProduct = () => {
    setCurrentTab('products')
    setShowProductForm(true)
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardContent 
          onNavigate={setCurrentTab} 
          onAddCustomer={navigateToAddCustomer}
          onAddProduct={navigateToAddProduct}
        />
      case 'customers':
        return <CustomersContent 
          showAddForm={showCustomerForm}
          onFormClose={() => setShowCustomerForm(false)}
        />
      case 'products':
        return <ProductsContent 
          showAddForm={showProductForm}
          onFormClose={() => setShowProductForm(false)}
        />
      case 'calendar':
        return <CalendarContent />
      case 'ai-assistant':
        return <AIAssistantContent />
      default:
        return <DashboardContent 
          onNavigate={setCurrentTab} 
          onAddCustomer={navigateToAddCustomer}
          onAddProduct={navigateToAddProduct}
        />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        currentTab={currentTab} 
        onTabChange={setCurrentTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      
      <main className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="fade-in">
          {renderContent()}
        </div>
      </main>
    </div>
  )
}
