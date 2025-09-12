
'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Calendar, Clock, MapPin, Users, Plus, Settings, RotateCcw } from 'lucide-react'

interface CalendarEvent {
  id?: string
  title: string
  description?: string
  startTime: string
  endTime: string
  location?: string
  attendees?: string[]
  googleEventId?: string
}

interface GoogleCalendar {
  id: string
  summary: string
  primary?: boolean
  accessRole: string
}

export function CalendarIntegration() {
  const { toast } = useToast()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([])
  const [selectedCalendar, setSelectedCalendar] = useState<string>('primary')
  const [isConnected, setIsConnected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showEventForm, setShowEventForm] = useState(false)
  const [newEvent, setNewEvent] = useState<CalendarEvent>({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    attendees: []
  })

  useEffect(() => {
    checkConnectionStatus()
    if (isConnected) {
      fetchCalendars()
      fetchEvents()
    }
  }, [isConnected])

  const checkConnectionStatus = async () => {
    try {
      const response = await fetch('/api/calendar/status')
      const data = await response.json()
      setIsConnected(data.connected)
    } catch (error) {
      console.error('Error checking connection status:', error)
    }
  }

  const connectToGoogle = async () => {
    try {
      const response = await fetch('/api/calendar/auth')
      const data = await response.json()
      
      if (data.authUrl) {
        window.location.href = data.authUrl
      }
    } catch (error) {
      toast({
        title: 'Connection Error',
        description: 'Failed to connect to Google Calendar',
        variant: 'destructive',
      })
    }
  }

  const fetchCalendars = async () => {
    try {
      const response = await fetch('/api/calendar/calendars')
      if (response.ok) {
        const data = await response.json()
        setCalendars(data.calendars)
      }
    } catch (error) {
      console.error('Error fetching calendars:', error)
    }
  }

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/calendar/events?calendarId=${selectedCalendar}`)
      if (response.ok) {
        const data = await response.json()
        setEvents(data.events)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setLoading(false)
    }
  }

  const createEvent = async () => {
    if (!newEvent.title || !newEvent.startTime || !newEvent.endTime) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newEvent,
          calendarId: selectedCalendar,
          attendees: newEvent.attendees?.filter(email => email.trim())
        }),
      })

      if (response.ok) {
        toast({
          title: 'Event Created',
          description: 'Calendar event created successfully',
        })
        setShowEventForm(false)
        setNewEvent({
          title: '',
          description: '',
          startTime: '',
          endTime: '',
          location: '',
          attendees: []
        })
        fetchEvents()
      } else {
        throw new Error('Failed to create event')
      }
    } catch (error) {
      toast({
        title: 'Creation Error',
        description: 'Failed to create calendar event',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const syncWithGoogle = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ calendarId: selectedCalendar }),
      })

      if (response.ok) {
        toast({
          title: 'Sync Complete',
          description: 'Calendar synced successfully',
        })
        fetchEvents()
      } else {
        throw new Error('Sync failed')
      }
    } catch (error) {
      toast({
        title: 'Sync Error',
        description: 'Failed to sync with Google Calendar',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString()
  }

  if (!isConnected) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <CardTitle>Google Calendar Integration</CardTitle>
          <CardDescription>
            Connect your Google Calendar to sync events and create new ones directly from the CRM
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button onClick={connectToGoogle} className="w-full">
            <Settings className="h-4 w-4 mr-2" />
            Connect to Google Calendar
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Calendar Management</h2>
          <p className="text-muted-foreground">
            Manage your calendar events and sync with Google Calendar
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={syncWithGoogle} disabled={loading}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Sync with Google
          </Button>
          <Button onClick={() => setShowEventForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label>Calendar</Label>
          <Select value={selectedCalendar} onValueChange={(value) => {
            setSelectedCalendar(value)
            fetchEvents()
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Select calendar" />
            </SelectTrigger>
            <SelectContent>
              {calendars.map((calendar) => (
                <SelectItem key={calendar.id} value={calendar.id}>
                  {calendar.summary} {calendar.primary ? '(Primary)' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {showEventForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Event</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter event title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Enter location"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time *</Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={newEvent.startTime}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, startTime: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End Time *</Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={newEvent.endTime}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, endTime: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newEvent.description}
                onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter event description"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={createEvent} disabled={loading}>
                Create Event
              </Button>
              <Button variant="outline" onClick={() => setShowEventForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Events</CardTitle>
          <CardDescription>
            Events from your selected Google Calendar
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-6">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              No upcoming events found
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="flex items-start gap-4 p-4 border rounded">
                  <Calendar className="h-5 w-5 mt-0.5 text-primary" />
                  <div className="flex-1">
                    <h4 className="font-medium">{event.title}</h4>
                    {event.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {event.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDateTime(event.startTime)} - {formatDateTime(event.endTime)}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {event.location}
                        </div>
                      )}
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
