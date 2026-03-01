import { Meeting, CalendarProvider } from '../database/models/Meeting';
import { User } from '../database/models/User';
import { Association } from '../database/models/Association';
import { Op } from 'sequelize';

// Google Calendar API types (would require @googleapis/calendar package)
// For now, we provide the interface and mock implementation
interface GoogleCalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{ email: string }>;
}

interface AppleCalendarEvent {
  summary: string;
  description?: string;
  location?: string;
  startDate: Date;
  endDate: Date;
  attendees?: Array<{ email: string }>;
}

/**
 * Calendar Sync Service
 * Handles synchronization of meetings with Google and Apple Calendar
 */
export class CalendarService {
  private googleOAuth2Client: any = null;
  
  constructor() {
    // Initialize Google OAuth2 client if credentials are available
    if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
      // Would initialize: this.googleOAuth2Client = new google.auth.OAuth2(...)
    }
  }

  /**
   * Sync a meeting to Google Calendar
   */
  async syncToGoogleCalendar(meeting: Meeting, association: Association): Promise<string | null> {
    try {
      const event = this.createGoogleEvent(meeting, association);
      
      // In production, this would call Google Calendar API:
      // const calendar = google.calendar({ version: 'v3', auth: this.googleOAuth2Client });
      // const response = await calendar.events.insert({
      //   calendarId: 'primary',
      //   requestBody: event,
      // });
      // return response.data.id;
      
      console.log(`[Calendar] Would sync meeting ${meeting.id} to Google Calendar`);
      return `google_${meeting.id}_${Date.now()}`; // Mock event ID
    } catch (error) {
      console.error('[Calendar] Google sync error:', error);
      return null;
    }
  }

  /**
   * Update an existing Google Calendar event
   */
  async updateGoogleCalendarEvent(
    eventId: string, 
    meeting: Meeting, 
    association: Association
  ): Promise<boolean> {
    try {
      const event = this.createGoogleEvent(meeting, association);
      
      // In production:
      // const calendar = google.calendar({ version: 'v3', auth: this.googleOAuth2Client });
      // await calendar.events.update({
      //   calendarId: 'primary',
      //   eventId: eventId,
      //   requestBody: event,
      // });
      
      console.log(`[Calendar] Would update Google Calendar event ${eventId}`);
      return true;
    } catch (error) {
      console.error('[Calendar] Google update error:', error);
      return false;
    }
  }

  /**
   * Delete a Google Calendar event
   */
  async deleteGoogleCalendarEvent(eventId: string): Promise<boolean> {
    try {
      // In production:
      // const calendar = google.calendar({ version: 'v3', auth: this.googleOAuth2Client });
      // await calendar.events.delete({
      //   calendarId: 'primary',
      //   eventId: eventId,
      // });
      
      console.log(`[Calendar] Would delete Google Calendar event ${eventId}`);
      return true;
    } catch (error) {
      console.error('[Calendar] Google delete error:', error);
      return false;
    }
  }

  /**
   * Sync a meeting to Apple Calendar (via iCal export)
   */
  async syncToAppleCalendar(meeting: Meeting, association: Association): Promise<string | null> {
    try {
      const event = this.createAppleEvent(meeting, association);
      
      // Apple Calendar integration would typically involve:
      // 1. Generating an .ics file
      // 2. Sending it via email to the user
      // 3. Or using Apple Push Notifications for CalendarKit
      
      console.log(`[Calendar] Would sync meeting ${meeting.id} to Apple Calendar`);
      return `apple_${meeting.id}_${Date.now()}`; // Mock event ID
    } catch (error) {
      console.error('[Calendar] Apple sync error:', error);
      return null;
    }
  }

  /**
   * Update an Apple Calendar event
   */
  async updateAppleCalendarEvent(
    eventId: string, 
    meeting: Meeting, 
    association: Association
  ): Promise<boolean> {
    try {
      // Similar to create but with update
      console.log(`[Calendar] Would update Apple Calendar event ${eventId}`);
      return true;
    } catch (error) {
      console.error('[Calendar] Apple update error:', error);
      return false;
    }
  }

  /**
   * Delete an Apple Calendar event
   */
  async deleteAppleCalendarEvent(eventId: string): Promise<boolean> {
    try {
      console.log(`[Calendar] Would delete Apple Calendar event ${eventId}`);
      return true;
    } catch (error) {
      console.error('[Calendar] Apple delete error:', error);
      return false;
    }
  }

  /**
   * Generate iCal (.ics) file content for a meeting
   */
  generateICalFile(meeting: Meeting, association: Association): string {
    const eventId = meeting.appleCalendarEventId || `meeting-${meeting.id}`;
    const startDate = this.formatDateForICal(meeting.scheduledDate, meeting.scheduledTime);
    const endDate = this.addHours(startDate, 2); // Default 2-hour meeting
    
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//${association.name}//Meeting Manager//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
DTSTART:${this.formatICalDateTime(startDate)}
DTEND:${this.formatICalDateTime(endDate)}
DTSTAMP:${this.formatICalDateTime(new Date())}
UID:${eventId}
ORGANIZER;CN=${association.name}:mailto:info@${association.id}.com
SUMMARY:${meeting.title}
DESCRIPTION:${meeting.description || ''}
LOCATION:${meeting.location}
STATUS:${this.mapMeetingStatusToICal(meeting.status)}
END:VEVENT
END:VCALENDAR`;

    return icsContent;
  }

  /**
   * Sync a meeting to its configured calendar provider
   */
  async syncMeeting(meeting: Meeting, association: Association): Promise<void> {
    if (!meeting.calendarSyncEnabled) {
      return;
    }

    switch (meeting.calendarProvider) {
      case CalendarProvider.GOOGLE:
        if (meeting.googleCalendarEventId) {
          await this.updateGoogleCalendarEvent(
            meeting.googleCalendarEventId, 
            meeting, 
            association
          );
        } else {
          const eventId = await this.syncToGoogleCalendar(meeting, association);
          if (eventId) {
            await meeting.update({ 
              googleCalendarEventId: eventId,
              calendarSyncedAt: new Date()
            });
          }
        }
        break;
        
      case CalendarProvider.APPLE:
        if (meeting.appleCalendarEventId) {
          await this.updateAppleCalendarEvent(
            meeting.appleCalendarEventId, 
            meeting, 
            association
          );
        } else {
          const eventId = await this.syncToAppleCalendar(meeting, association);
          if (eventId) {
            await meeting.update({ 
              appleCalendarEventId: eventId,
              calendarSyncedAt: new Date()
            });
          }
        }
        break;
        
      case CalendarProvider.NONE:
      default:
        // No sync needed
        break;
    }
  }

  /**
   * Delete a meeting from its configured calendar
   */
  async deleteMeetingFromCalendar(meeting: Meeting): Promise<void> {
    if (!meeting.calendarSyncEnabled) {
      return;
    }

    switch (meeting.calendarProvider) {
      case CalendarProvider.GOOGLE:
        if (meeting.googleCalendarEventId) {
          await this.deleteGoogleCalendarEvent(meeting.googleCalendarEventId);
        }
        break;
        
      case CalendarProvider.APPLE:
        if (meeting.appleCalendarEventId) {
          await this.deleteAppleCalendarEvent(meeting.appleCalendarEventId);
        }
        break;
    }
  }

  /**
   * Bulk sync all pending meetings
   */
  async bulkSyncMeetings(): Promise<{ success: number; failed: number }> {
    const pendingMeetings = await Meeting.findAll({
      where: {
        calendarSyncEnabled: true,
        status: {
          [Op.in]: ['scheduled', 'in_progress'] as any
        },
        [Op.or]: [
          { googleCalendarEventId: { [Op.eq]: null } } as any,
          { appleCalendarEventId: { [Op.eq]: null } } as any
        ]
      },
      include: [
        { model: Association, as: 'association' }
      ]
    });

    let success = 0;
    let failed = 0;

    for (const meeting of pendingMeetings) {
      try {
        const association = (meeting as any).association;
        await this.syncMeeting(meeting, association);
        success++;
      } catch (error) {
        console.error(`[Calendar] Failed to sync meeting ${meeting.id}:`, error);
        failed++;
      }
    }

    return { success, failed };
  }

  // Private helper methods
  
  private createGoogleEvent(meeting: Meeting, association: Association): GoogleCalendarEvent {
    const startDateTime = this.combineDateAndTime(meeting.scheduledDate, meeting.scheduledTime);
    const endDateTime = this.addHours(startDateTime, 2);

    return {
      summary: `${meeting.title} - ${association.name}`,
      description: `
${meeting.description || ''}

Type: ${meeting.type}
Location: ${meeting.location}
${meeting.onlineMeetingUrl ? `Online Meeting: ${meeting.onlineMeetingUrl}` : ''}

---
Generated by Asociatii Proprietari
      `.trim(),
      location: meeting.location,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'Europe/Bucharest'
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'Europe/Bucharest'
      }
    };
  }

  private createAppleEvent(meeting: Meeting, association: Association): AppleCalendarEvent {
    const startDateTime = this.combineDateAndTime(meeting.scheduledDate, meeting.scheduledTime);
    const endDateTime = this.addHours(startDateTime, 2);

    return {
      summary: `${meeting.title} - ${association.name}`,
      description: meeting.description || '',
      location: meeting.location,
      startDate: startDateTime,
      endDate: endDateTime
    };
  }

  private combineDateAndTime(date: Date, time: string): Date {
    const [hours, minutes] = time.split(':').map(Number);
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  }

  private addHours(date: Date, hours: number): Date {
    return new Date(date.getTime() + hours * 60 * 60 * 1000);
  }

  private formatDateForICal(date: Date, time: string): Date {
    return this.combineDateAndTime(date, time);
  }

  private formatICalDateTime(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  private mapMeetingStatusToICal(status: string): string {
    const statusMap: Record<string, string> = {
      scheduled: 'CONFIRMED',
      in_progress: 'CONFIRMED',
      completed: 'CONFIRMED',
      cancelled: 'CANCELLED',
      postponed: 'TENTATIVE'
    };
    return statusMap[status] || 'CONFIRMED';
  }
}

export default new CalendarService();
