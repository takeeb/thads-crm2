

import { google, calendar_v3, Auth } from 'googleapis'

export interface CalendarEvent {
  id?: string
  title: string
  description?: string
  startTime: string
  endTime: string
  location?: string
  attendees?: string[]
}

export class GoogleCalendarService {
  private auth: Auth.OAuth2Client
  private calendar: calendar_v3.Calendar

  constructor(accessToken: string) {
    this.auth = new google.auth.OAuth2()
    this.auth.setCredentials({ access_token: accessToken })
    this.calendar = google.calendar({ version: 'v3', auth: this.auth })
  }

  async createEvent(calendarId: string, event: CalendarEvent) {
    try {
      const response = await this.calendar.events.insert({
        calendarId: calendarId || 'primary',
        requestBody: {
          summary: event.title,
          description: event.description,
          location: event.location,
          start: {
            dateTime: event.startTime,
            timeZone: 'UTC'
          },
          end: {
            dateTime: event.endTime,
            timeZone: 'UTC'
          },
          attendees: event.attendees?.map((email: string) => ({ email })),
        },
      })
      return response.data
    } catch (error) {
      console.error('Error creating calendar event:', error)
      throw error
    }
  }

  async updateEvent(calendarId: string, eventId: string, event: CalendarEvent) {
    try {
      const response = await this.calendar.events.update({
        calendarId: calendarId || 'primary',
        eventId,
        requestBody: {
          summary: event.title,
          description: event.description,
          location: event.location,
          start: {
            dateTime: event.startTime,
            timeZone: 'UTC'
          },
          end: {
            dateTime: event.endTime,
            timeZone: 'UTC'
          },
          attendees: event.attendees?.map((email: string) => ({ email })),
        },
      })
      return response.data
    } catch (error) {
      console.error('Error updating calendar event:', error)
      throw error
    }
  }

  async deleteEvent(calendarId: string, eventId: string) {
    try {
      await this.calendar.events.delete({
        calendarId: calendarId || 'primary',
        eventId,
      })
      return true
    } catch (error) {
      console.error('Error deleting calendar event:', error)
      throw error
    }
  }

  async getEvents(calendarId: string, timeMin?: string, timeMax?: string): Promise<calendar_v3.Schema$Event[]> {
    try {
      const response = await this.calendar.events.list({
        calendarId: calendarId || 'primary',
        timeMin: timeMin || new Date().toISOString(),
        timeMax,
        singleEvents: true,
        orderBy: 'startTime',
      })
      return response.data.items || []
    } catch (error) {
      console.error('Error fetching calendar events:', error)
      throw error
    }
  }

  async getCalendars(): Promise<calendar_v3.Schema$CalendarListEntry[]> {
    try {
      const response = await this.calendar.calendarList.list()
      return response.data.items || []
    } catch (error) {
      console.error('Error fetching calendars:', error)
      throw error
    }
  }
}
