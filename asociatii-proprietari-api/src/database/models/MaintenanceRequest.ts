import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum MaintenanceRequestType {
  PRIVATE = 'private',           // Spatiu privat
  COMMON = 'common',            // Spatiu comun
  URGENT = 'urgent',            // Urgenta
}

export enum MaintenanceCategory {
  PLUMBING = 'plumbing',           // Instalatii sanitare
  ELECTRICAL = 'electrical',       // Instalatii electrice
  HEATING = 'heating',             // Incalzire
  STRUCTURAL = 'structural',      // Structura cladire
  ELEVATOR = 'elevator',           // Lift
  DOORWAY = 'doorway',             // Usa de intrare
  INTERCOM = 'intercom',           // Interfon
  WINDOW = 'window',               // Geamuri
  ROOF = 'roof',                   // Acoperis
  FACADE = 'facade',               // Fatada
  GARDEN = 'garden',               // Spatiu verde
  CLEANING = 'cleaning',           // Curatenie
  SECURITY = 'security',           // Securitate
  OTHER = 'other',                 // Altele
}

export enum MaintenancePriority {
  LOW = 'low',           // Scăzută
  MEDIUM = 'medium',     // Medie
  HIGH = 'high',         // Ridicată
  URGENT = 'urgent',     // Urgentă
}

export enum MaintenanceStatus {
  SUBMITTED = 'submitted',             // Depus
  UNDER_REVIEW = 'under_review',       // In analiza
  ASSIGNED = 'assigned',                // Atribuit furnizorului
  IN_PROGRESS = 'in_progress',         // In lucru
  PENDING_RESIDENT = 'pending_resident', // Asteapta confirmare rezident
  RESOLVED = 'resolved',                // Rezolvat
  CANCELLED = 'cancelled',              // Anulat
  REJECTED = 'rejected',               // Respins
}

interface MaintenanceRequestAttributes {
  id: string;
  associationId: string;
  apartmentId: string;
  submittedById: string;
  assignedToId?: string;
  vendorId?: string;
  
  requestNumber: string;
  type: MaintenanceRequestType;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  
  title: string;
  description: string;
  location: string;
  attachments: string; // JSON array of attachment URLs
  
  // Timeline
  assignedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  residentConfirmedAt?: Date;
  estimatedCost?: number;
  actualCost?: number;
  
  // Resolution
  resolution?: string;
  resolutionNotes?: string;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface MaintenanceRequestCreationAttributes extends Optional<MaintenanceRequestAttributes, 'id' | 'assignedToId' | 'vendorId' | 'attachments' | 'assignedAt' | 'startedAt' | 'completedAt' | 'residentConfirmedAt' | 'estimatedCost' | 'actualCost' | 'resolution' | 'resolutionNotes'> {}

export class MaintenanceRequest extends Model<MaintenanceRequestAttributes, MaintenanceRequestCreationAttributes> implements MaintenanceRequestAttributes {
  public id!: string;
  public associationId!: string;
  public apartmentId!: string;
  public submittedById!: string;
  public assignedToId?: string;
  public vendorId?: string;
  public requestNumber!: string;
  public type!: MaintenanceRequestType;
  public category!: MaintenanceCategory;
  public priority!: MaintenancePriority;
  public status!: MaintenanceStatus;
  public title!: string;
  public description!: string;
  public location!: string;
  public attachments!: string;
  public assignedAt?: Date;
  public startedAt?: Date;
  public completedAt?: Date;
  public residentConfirmedAt?: Date;
  public estimatedCost?: number;
  public actualCost?: number;
  public resolution?: string;
  public resolutionNotes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get attachmentList(): string[] {
    try {
      return JSON.parse(this.attachments);
    } catch {
      return [];
    }
  }

  public get isResolved(): boolean {
    return this.status === MaintenanceStatus.RESOLVED;
  }

  public get isUrgent(): boolean {
    return this.priority === MaintenancePriority.URGENT || this.type === MaintenanceRequestType.URGENT;
  }
}

MaintenanceRequest.init(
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
    apartmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'apartment_id',
      references: {
        model: 'apartments',
        key: 'id',
      },
    },
    submittedById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'submitted_by_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    assignedToId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'assigned_to_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    vendorId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'vendor_id',
    },
    requestNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      field: 'request_number',
    },
    type: {
      type: DataTypes.ENUM(...Object.values(MaintenanceRequestType)),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(...Object.values(MaintenanceCategory)),
      allowNull: false,
    },
    priority: {
      type: DataTypes.ENUM(...Object.values(MaintenancePriority)),
      allowNull: false,
      defaultValue: MaintenancePriority.MEDIUM,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(MaintenanceStatus)),
      allowNull: false,
      defaultValue: MaintenanceStatus.SUBMITTED,
    },
    title: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
    },
    assignedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'assigned_at',
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'started_at',
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'completed_at',
    },
    residentConfirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'resident_confirmed_at',
    },
    estimatedCost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: 'estimated_cost',
    },
    actualCost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: 'actual_cost',
    },
    resolution: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolutionNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'resolution_notes',
    },
  },
  {
    sequelize,
    tableName: 'maintenance_requests',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['association_id', 'status'],
      },
      {
        fields: ['request_number'],
        unique: true,
      },
    ],
  }
);

export default MaintenanceRequest;
