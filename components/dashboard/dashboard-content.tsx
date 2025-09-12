
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Users, 
  Package, 
  Calendar, 
  TrendingUp, 
  DollarSign,
  Clock,
  Target,
  Activity
} from 'lucide-react'

interface DashboardContentProps {
  onNavigate: (tab: string) => void
  onAddCustomer: () => void
  onAddProduct: () => void
}

export function DashboardContent({ onNavigate, onAddCustomer, onAddProduct }: DashboardContentProps) {
  const stats = [
    {
      title: 'Total Customers',
      value: '1,247',
      change: '+12%',
      trend: 'up',
      icon: Users,
    },
    {
      title: 'Upcoming Events',
      value: '23',
      change: '-3%',
      trend: 'down',
      icon: Calendar,
    },
    {
      title: 'Recent Activities',
      value: '89',
      change: '+8%',
      trend: 'up',
      icon: Activity,
    },
    {
      title: 'This Month Tasks',
      value: '45',
      change: '+15%',
      trend: 'up',
      icon: Target,
    },
  ]

  const recentActivities = [
    {
      id: 1,
      type: 'meeting',
      title: 'Meeting with John Doe',
      description: 'Product demo scheduled',
      time: '2 hours ago',
      icon: Calendar,
    },
    {
      id: 2,
      type: 'customer',
      title: 'New customer registered',
      description: 'Sarah Wilson from TechCorp',
      time: '4 hours ago',
      icon: Users,
    },
    {
      id: 3,
      type: 'product',
      title: 'Product updated',
      description: 'MacBook Pro inventory updated',
      time: '6 hours ago',
      icon: Package,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your CRM.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-green-500" />
          <span className="text-sm text-muted-foreground">All systems operational</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats?.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat?.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold animate-count-up">{stat?.value}</div>
              <p className={`text-xs flex items-center mt-1 ${
                stat?.trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className="h-3 w-3 mr-1" />
                {stat?.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activities & Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activities
            </CardTitle>
            <CardDescription>
              Latest updates across your CRM
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities?.map((activity) => (
                <div key={activity?.id} className="flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                    <activity.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {activity?.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {activity?.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity?.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <button 
                onClick={onAddCustomer}
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted transition-colors cursor-pointer"
              >
                <Users className="h-5 w-5 text-primary" />
                <div className="text-left">
                  <p className="text-sm font-medium">Add New Customer</p>
                  <p className="text-xs text-muted-foreground">Create a new customer profile</p>
                </div>
              </button>
              <button 
                onClick={() => onNavigate('calendar')}
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted transition-colors cursor-pointer"
              >
                <Calendar className="h-5 w-5 text-primary" />
                <div className="text-left">
                  <p className="text-sm font-medium">Schedule Meeting</p>
                  <p className="text-xs text-muted-foreground">Book a new calendar event</p>
                </div>
              </button>
              <button 
                onClick={onAddProduct}
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted transition-colors cursor-pointer"
              >
                <Package className="h-5 w-5 text-primary" />
                <div className="text-left">
                  <p className="text-sm font-medium">Add Product</p>
                  <p className="text-xs text-muted-foreground">Register a new product</p>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
