import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum MeetingType {
  ORDINARY = 'ordinary',         // Adunare Generala Ordinaria
  EXTRAORDINARY = 'extraordinary', // Adunare Generala Extraordinara
  COMMITTEE = 'committee',       // Sedinta Comitet
}

export enum MeetingStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  POSTPONED = 'postponed',
}

export enum VoteType {
  SIMPLE_MAJORITY = 'simple_majority',       // Majoritate simpla (50% + 1)
  TWO_THIRDS_MAJORITY = 'two_thirds_majority', // Majoritate de 2/3
  UNANIMOUS = 'unanimous',                   // Unanimitate
}

export enum AttendanceType {
  IN_PERSON = 'in_person',
  PROXY = 'proxy',
  ONLINE = 'online',
}

export enum CalendarProvider {
  GOOGLE = 'google',
  APPLE = 'apple',
  NONE = 'none',
}

interface MeetingAttributes {
  id: string;
  associationId: string;
  createdById: string;
  
  title: string;
  type: MeetingType;
  status: MeetingStatus;
  
  scheduledDate: Date;
  scheduledTime: string;
  location: string;
  onlineMeetingUrl?: string;
  
  // Agenda
  agenda: string; // JSON array of agenda items
  description?: string;
  documents: string; // JSON array of document references
  
  // Quorum
  totalOwners: number;
  requiredQuorum: number;
  presentOwners: number;
  quorumMet: boolean;
  
  // Results
  votingResults?: string; // JSON object of voting results
  minutes?: string;
  resolution?: string;
  
  // Dates
  publishedAt?: Date;
  startedAt?: Date;
  endedAt?: Date;
  
  // Calendar Sync
  calendarProvider: CalendarProvider;
  googleCalendarEventId?: string;
  appleCalendarEventId?: string;
  calendarSyncEnabled: boolean;
  calendarSyncedAt?: Date;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface MeetingCreationAttributes extends Optional<MeetingAttributes, 'id' | 'status' | 'documents' | 'totalOwners' | 'requiredQuorum' | 'presentOwners' | 'quorumMet' | 'votingResults' | 'minutes' | 'resolution' | 'publishedAt' | 'startedAt' | 'endedAt'> {}

export class Meeting extends Model<MeetingAttributes, MeetingCreationAttributes> implements MeetingAttributes {
  public id!: string;
  public associationId!: string;
  public createdById!: string;
  public title!: string;
  public type!: MeetingType;
  public status!: MeetingStatus;
  public scheduledDate!: Date;
  public scheduledTime!: string;
  public location!: string;
  public onlineMeetingUrl?: string;
  public agenda!: string;
  public description?: string;
  public documents!: string;
  public totalOwners!: number;
  public requiredQuorum!: number;
  public presentOwners!: number;
  public quorumMet!: boolean;
  public votingResults?: string;
  public minutes?: string;
  public resolution?: string;
  public publishedAt?: Date;
  public startedAt?: Date;
  public endedAt?: Date;
  public calendarProvider!: CalendarProvider;
  public googleCalendarEventId?: string;
  public appleCalendarEventId?: string;
  public calendarSyncEnabled!: boolean;
  public calendarSyncedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get isPast(): boolean {
    return new Date() > this.scheduledDate;
  }

  public get agendaItems(): any[] {
    try {
      return JSON.parse(this.agenda);
    } catch {
      return [];
    }
  }
}

Meeting.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    associationId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'association_id',
      references: {
        model: 'associations',
        key: 'id',
      },
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(...Object.values(MeetingType)),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(MeetingStatus)),
      allowNull: false,
      defaultValue: MeetingStatus.SCHEDULED,
    },
    scheduledDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'scheduled_date',
    },
    scheduledTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
      field: 'scheduled_time',
    },
    location: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    onlineMeetingUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'online_meeting_url',
    },
    agenda: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    documents: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      field: 'documents',
    },
    totalOwners: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_owners',
    },
    requiredQuorum: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'required_quorum',
    },
    presentOwners: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'present_owners',
    },
    quorumMet: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'quorum_met',
    },
    votingResults: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'voting_results',
    },
    minutes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolution: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'published_at',
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'started_at',
    },
    endedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'ended_at',
    },
    calendarProvider: {
      type: DataTypes.ENUM(...Object.values(CalendarProvider)),
      allowNull: false,
      defaultValue: CalendarProvider.NONE,
      field: 'calendar_provider',
    },
    googleCalendarEventId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'google_calendar_event_id',
    },
    appleCalendarEventId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'apple_calendar_event_id',
    },
    calendarSyncEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'calendar_sync_enabled',
    },
    calendarSyncedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'calendar_synced_at',
    },
  },
  {
    sequelize,
    tableName: 'meetings',
    timestamps: true,
    underscored: true,
  }
);

export default Meeting;
