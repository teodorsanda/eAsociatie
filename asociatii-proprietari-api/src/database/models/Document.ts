import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum DocumentType {
  FOUNDING_DOCUMENT = 'founding_document',   // Acte constitutive
  MEETING_MINUTES = 'meeting_minutes',       // Procese verbale
  FINANCIAL_REPORT = 'financial_report',      // Rapoarte financiare
  CONTRACT = 'contract',                     // Contracte
  INSURANCE = 'insurance',                    // Asigurari
  INVOICE = 'invoice',                       // Facturi
  RECEIPT = 'receipt',                       // Chitante
  TECHNICAL = 'technical',                   // Documentatii tehnice
  CORRESPONDENCE = 'correspondence',         // Corespondenta
  OTHER = 'other',                          // Altele
}

export enum DocumentAccess {
  ADMIN_ONLY = 'admin_only',     // Doar administratorii
  OWNERS_ONLY = 'owners_only',   // Doar proprietarii
  ALL_RESIDENTS = 'all_residents', // Toti rezidentii
  SELECTED_USERS = 'selected_users', // Doar utilizatorii selectati
}

interface DocumentAttributes {
  id: string;
  associationId: string;
  uploadedById: string;
  
  name: string;
  description?: string;
  type: DocumentType;
  folderId?: string;
  access: DocumentAccess;
  selectedUsers?: string; // JSON array of user IDs for SELECTED_USERS access
  
  // File info
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  thumbnailUrl?: string;
  
  // Versioning
  version: number;
  previousVersionId?: string;
  
  // Metadata
  isArchived: boolean;
  archivedAt?: Date;
  archivedById?: string;
  
  expiresAt?: Date;
  tags: string; // JSON array of tags
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface DocumentCreationAttributes extends Optional<DocumentAttributes, 'id' | 'description' | 'folderId' | 'thumbnailUrl' | 'version' | 'previousVersionId' | 'isArchived' | 'archivedAt' | 'archivedById' | 'expiresAt' | 'tags'> {}

export class Document extends Model<DocumentAttributes, DocumentCreationAttributes> implements DocumentAttributes {
  public id!: string;
  public associationId!: string;
  public uploadedById!: string;
  public name!: string;
  public description?: string;
  public type!: DocumentType;
  public folderId?: string;
  public access!: DocumentAccess;
  public selectedUsers?: string;
  public fileName!: string;
  public fileSize!: number;
  public mimeType!: string;
  public fileUrl!: string;
  public thumbnailUrl?: string;
  public version!: number;
  public previousVersionId?: string;
  public isArchived!: boolean;
  public archivedAt?: Date;
  public archivedById?: string;
  public expiresAt?: Date;
  public tags!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get tagList(): string[] {
    try {
      return JSON.parse(this.tags);
    } catch {
      return [];
    }
  }

  public get fileExtension(): string {
    const parts = this.fileName.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }
}

Document.init(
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
    uploadedById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'uploaded_by_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM(...Object.values(DocumentType)),
      allowNull: false,
    },
    folderId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'folder_id',
    },
    access: {
      type: DataTypes.ENUM(...Object.values(DocumentAccess)),
      allowNull: false,
      defaultValue: DocumentAccess.OWNERS_ONLY,
    },
    selectedUsers: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      field: 'selected_users',
    },
    fileName: {
      type: DataTypes.STRING(500),
      allowNull: false,
      field: 'file_name',
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'file_size',
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'mime_type',
    },
    fileUrl: {
      type: DataTypes.STRING(1000),
      allowNull: false,
      field: 'file_url',
    },
    thumbnailUrl: {
      type: DataTypes.STRING(1000),
      allowNull: true,
      field: 'thumbnail_url',
    },
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    previousVersionId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'previous_version_id',
    },
    isArchived: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_archived',
    },
    archivedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'archived_at',
    },
    archivedById: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'archived_by_id',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at',
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
  },
  {
    sequelize,
    tableName: 'documents',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['association_id', 'type'],
      },
    ],
  }
);

export default Document;
