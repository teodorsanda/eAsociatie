import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum MessageType {
  DIRECT = 'direct',           // Mesaj direct
  BROADCAST = 'broadcast',     // Mesaj broadcast
  SYSTEM = 'system',          // Mesaj sistem
}

export enum MessageStatus {
  UNREAD = 'unread',
  READ = 'read',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}

interface MessageAttributes {
  id: string;
  associationId: string;
  senderId: string;
  recipientId?: string;
  
  type: MessageType;
  subject?: string;
  content: string;
  status: MessageStatus;
  
  // Threading
  parentId?: string;
  threadId?: string;
  
  // Attachments
  attachments: string; // JSON array
  
  // Read tracking
  readAt?: Date;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface MessageCreationAttributes extends Optional<MessageAttributes, 'id' | 'recipientId' | 'subject' | 'attachments' | 'parentId' | 'threadId' | 'readAt'> {}

export class Message extends Model<MessageAttributes, MessageCreationAttributes> implements MessageAttributes {
  public id!: string;
  public associationId!: string;
  public senderId!: string;
  public recipientId?: string;
  public type!: MessageType;
  public subject?: string;
  public content!: string;
  public status!: MessageStatus;
  public parentId?: string;
  public threadId?: string;
  public attachments!: string;
  public readAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get attachmentList(): string[] {
    try {
      return JSON.parse(this.attachments);
    } catch {
      return [];
    }
  }

  public get isUnread(): boolean {
    return this.status === MessageStatus.UNREAD;
  }
}

Message.init(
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
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'sender_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    recipientId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'recipient_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(MessageType)),
      allowNull: false,
      defaultValue: MessageType.DIRECT,
    },
    subject: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(MessageStatus)),
      allowNull: false,
      defaultValue: MessageStatus.UNREAD,
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'parent_id',
      references: {
        model: 'messages',
        key: 'id',
      },
    },
    threadId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'thread_id',
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'read_at',
    },
  },
  {
    sequelize,
    tableName: 'messages',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['recipient_id', 'status'],
      },
    ],
  }
);

export default Message;
