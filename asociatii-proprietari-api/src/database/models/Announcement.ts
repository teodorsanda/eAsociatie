import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum AnnouncementType {
  GENERAL = 'general',             // General
  URGENT = 'urgent',               // Urgent
  MEETING = 'meeting',             // Sedinta
  PAYMENT = 'payment',             // Plata
  MAINTENANCE = 'maintenance',     // Intretinere
  SAFETY = 'safety',               // Securitate
}

export enum AnnouncementTarget {
  ALL = 'all',               // Toti rezidentii
  OWNERS_ONLY = 'owners',   // Doar proprietarii
  TENANTS_ONLY = 'tenants', // Doar chiriasii
}

export enum AnnouncementPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
}

interface AnnouncementAttributes {
  id: string;
  associationId: string;
  createdById: string;
  
  title: string;
  content: string;
  type: AnnouncementType;
  target: AnnouncementTarget;
  priority: AnnouncementPriority;
  
  // Attachments
  attachments: string; // JSON array of attachment URLs
  
  // Publishing
  isPublished: boolean;
  publishedAt?: Date;
  expiresAt?: Date;
  
  // Display
  isPinned: boolean;
  showOnDashboard: boolean;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface AnnouncementCreationAttributes extends Optional<AnnouncementAttributes, 'id' | 'attachments' | 'isPublished' | 'publishedAt' | 'expiresAt' | 'isPinned' | 'showOnDashboard'> {}

export class Announcement extends Model<AnnouncementAttributes, AnnouncementCreationAttributes> implements AnnouncementAttributes {
  public id!: string;
  public associationId!: string;
  public createdById!: string;
  public title!: string;
  public content!: string;
  public type!: AnnouncementType;
  public target!: AnnouncementTarget;
  public priority!: AnnouncementPriority;
  public attachments!: string;
  public isPublished!: boolean;
  public publishedAt?: Date;
  public expiresAt?: Date;
  public isPinned!: boolean;
  public showOnDashboard!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get attachmentList(): string[] {
    try {
      return JSON.parse(this.attachments);
    } catch {
      return [];
    }
  }

  public get isExpired(): boolean {
    return this.expiresAt ? new Date() > this.expiresAt : false;
  }
}

Announcement.init(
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
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(...Object.values(AnnouncementType)),
      allowNull: false,
      defaultValue: AnnouncementType.GENERAL,
    },
    target: {
      type: DataTypes.ENUM(...Object.values(AnnouncementTarget)),
      allowNull: false,
      defaultValue: AnnouncementTarget.ALL,
    },
    priority: {
      type: DataTypes.ENUM(...Object.values(AnnouncementPriority)),
      allowNull: false,
      defaultValue: AnnouncementPriority.NORMAL,
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_published',
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'published_at',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at',
    },
    isPinned: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_pinned',
    },
    showOnDashboard: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'show_on_dashboard',
    },
  },
  {
    sequelize,
    tableName: 'announcements',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['association_id', 'is_published'],
      },
    ],
  }
);

export default Announcement;
