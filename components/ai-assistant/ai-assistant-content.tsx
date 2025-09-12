
'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Bot, 
  Send,
  Lightbulb,
  TrendingUp,
  Calendar,
  Users,
  Zap,
  MessageCircle
} from 'lucide-react'

export function AIAssistantContent() {
  const [message, setMessage] = useState('')

  const suggestions = [
    {
      id: 1,
      type: 'follow-up',
      title: 'Follow up with John Doe',
      description: 'Last contact was 5 days ago. Suggested action: Send follow-up email',
      priority: 'High',
      icon: Users,
    },
    {
      id: 2,
      type: 'meeting',
      title: 'Schedule product demo',
      description: 'Sarah Wilson showed interest in MacBook Pro. Schedule demo this week',
      priority: 'Medium',
      icon: Calendar,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="h-8 w-8 text-primary" />
            AI Assistant
          </h1>
          <p className="text-muted-foreground">
            Get intelligent insights and automate your CRM workflows
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Zap className="h-4 w-4 text-green-500" />
          <span className="text-sm text-muted-foreground">AI Active</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Chat with AI Assistant
              </CardTitle>
              <CardDescription>
                Ask questions about your customers, schedule events, or get insights
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {/* Chat Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto mb-4">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-muted rounded-lg p-3 text-sm">
                      Hello! I'm your AI assistant. I can help you manage customers, schedule meetings, analyze sales data, and provide insights. What would you like to know?
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Just now</div>
                  </div>
                </div>
                
                {/* Example conversation */}
                <div className="flex items-start gap-3 justify-end">
                  <div className="flex-1">
                    <div className="bg-primary rounded-lg p-3 text-sm text-primary-foreground ml-12">
                      Show me customers who haven't been contacted in the last week
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 text-right">2 minutes ago</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-muted rounded-lg p-3 text-sm">
                      I found 23 customers who haven't been contacted in the last 7 days. Here are the top 5 priorities based on their value and last interaction:
                      <br /><br />
                      1. <strong>John Doe</strong> - Last contact: 5 days ago (High value customer)
                      <br />
                      2. <strong>TechCorp Inc.</strong> - Last contact: 6 days ago (Active prospect)
                      <br />
                      3. <strong>Sarah Wilson</strong> - Last contact: 7 days ago (Recently viewed products)
                      <br /><br />
                      Would you like me to draft follow-up emails for any of these customers?
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">1 minute ago</div>
                  </div>
                </div>
              </div>

              {/* Chat Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me anything about your CRM..."
                  value={message}
                  onChange={(e) => setMessage(e?.target?.value ?? '')}
                  onKeyPress={(e) => {
                    if (e?.key === 'Enter') {
                      // Handle send message
                      setMessage('')
                    }
                  }}
                />
                <Button size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Smart Suggestions
              </CardTitle>
              <CardDescription>
                AI-powered recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {suggestions?.map((suggestion) => (
                  <div key={suggestion?.id} className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <suggestion.icon className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">{suggestion?.title}</span>
                      </div>
                      <Badge 
                        variant={suggestion?.priority === 'High' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {suggestion?.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {suggestion?.description}
                    </p>
                    <Button size="sm" variant="outline" className="w-full">
                      Take Action
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick AI Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule optimal meeting times
                </Button>
                <Button variant="outline" className="w-full justify-start" size="sm">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Analyze sales patterns
                </Button>
                <Button variant="outline" className="w-full justify-start" size="sm">
                  <Users className="h-4 w-4 mr-2" />
                  Find similar customers
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
