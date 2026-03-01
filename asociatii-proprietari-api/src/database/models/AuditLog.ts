import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  PASSWORD_RESET = 'password_reset',
  FILE_UPLOAD = 'file_upload',
  FILE_DELETE = 'file_delete',
  EXPORT = 'export',
  VIEW = 'view',
}

export enum AuditResource {
  USER = 'user',
  ASSOCIATION = 'association',
  APARTMENT = 'apartment',
  PAYMENT = 'payment',
  EXPENSE = 'expense',
  FUND = 'fund',
  ANNOUNCEMENT = 'announcement',
  MEETING = 'meeting',
  MAINTENANCE = 'maintenance',
  DOCUMENT = 'document',
  MESSAGE = 'message',
  VENDOR = 'vendor',
  AUTH = 'auth',
}

interface AuditLogAttributes {
  id: string;
  userId?: string;
  associationId?: string;
  action: AuditAction;
  resource: AuditResource;
  resourceId?: string;
  description: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt?: Date;
}

interface AuditLogCreationAttributes extends Optional<AuditLogAttributes, 'id' | 'createdAt'> {}

export class AuditLog extends Model<AuditLogAttributes, AuditLogCreationAttributes> implements AuditLogAttributes {
  public id!: string;
  public userId?: string;
  public associationId?: string;
  public action!: AuditAction;
  public resource!: AuditResource;
  public resourceId?: string;
  public description!: string;
  public oldValues?: Record<string, any>;
  public newValues?: Record<string, any>;
  public ipAddress?: string;
  public userAgent?: string;
  public readonly createdAt!: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
    },
    associationId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'association_id',
    },
    action: {
      type: DataTypes.ENUM(...Object.values(AuditAction)),
      allowNull: false,
    },
    resource: {
      type: DataTypes.ENUM(...Object.values(AuditResource)),
      allowNull: false,
    },
    resourceId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'resource_id',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    oldValues: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'old_values',
    },
    newValues: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'new_values',
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
      field: 'ip_address',
    },
    userAgent: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'user_agent',
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['association_id'] },
      { fields: ['action'] },
      { fields: ['resource'] },
      { fields: ['created_at'] },
    ],
  }
);

export default AuditLog;
