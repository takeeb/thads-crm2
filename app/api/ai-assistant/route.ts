

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, context = 'general' } = body

    if (!message?.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.ABACUSAI_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI service not configured' },
        { status: 503 }
      )
    }

    // Get recent customer and product data for context
    let contextData = ''
    
    try {
      const [customers, products, recentEvents] = await Promise.all([
        prisma.customer.count(),
        prisma.product.count(), 
        prisma.calendarEvent.count({
          where: {
            startTime: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
            }
          }
        })
      ])

      contextData = `CRM System Context:
- Total Customers: ${customers}
- Total Products: ${products}  
- Recent Calendar Events (30 days): ${recentEvents}
- Current Date: ${new Date().toISOString().split('T')[0]}`

    } catch (dbError) {
      console.error('Error fetching context data:', dbError)
      contextData = 'CRM System Context: Unable to fetch current data'
    }

    // Call Abacus AI API
    const aiResponse = await fetch('https://api.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant for a CRM (Customer Relationship Management) system called "Thad's CRM". You help users manage customers, products, calendar events, and provide business insights.

${contextData}

Respond helpfully to user queries about:
- Customer management and analysis
- Product catalog and inventory
- Calendar and scheduling
- Business insights and recommendations
- CRM best practices

Keep responses concise, actionable, and relevant to CRM workflows. If the user asks about specific data that you don't have access to, politely explain that they would need to check their CRM dashboard or provide more specific information.`
          },
          {
            role: 'user', 
            content: message
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      })
    })

    if (!aiResponse.ok) {
      console.error('AI API Error:', aiResponse.status, aiResponse.statusText)
      return NextResponse.json(
        { error: 'AI service temporarily unavailable' },
        { status: 503 }
      )
    }

    const aiData = await aiResponse.json()
    const assistantMessage = aiData.choices?.[0]?.message?.content || 'I apologize, but I couldn\'t generate a response at this time.'

    // Optionally save the interaction to the database
    try {
      await prisma.aIInsight.create({
        data: {
          type: 'DATA_ANALYSIS',
          title: 'AI Assistant Query',
          description: `User: ${message}\nAssistant: ${assistantMessage}`,
          data: { query: message, response: assistantMessage, context },
          priority: 'MEDIUM'
        }
      })
    } catch (logError) {
      console.error('Failed to log AI interaction:', logError)
    }

    return NextResponse.json({
      message: assistantMessage,
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('AI Assistant API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

