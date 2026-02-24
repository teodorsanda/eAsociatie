import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

interface ApartmentAttributes {
  id: string;
  associationId: string;
  apartmentNumber: string;
  staircase: string;
  floor: number;
  surfaceArea: number; // Suprafata utila in mp
  sharePercentage: number; // Cota-parte indiviza (%)
  numberOfOccupants: number;
  waterMeterId?: string;
  heatingMeterId?: string;
  gasMeterId?: string;
  electricityMeterId?: string;
  ownerId?: string;
  tenantId?: string;
  intercomCode?: string;
  mailboxNumber?: string;
  floorLevel?: number;
  totalRooms: number;
  hasBalcony: boolean;
  hasParkingSpace: boolean;
  parkingSpaceNumber?: string;
  isActive: boolean;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ApartmentCreationAttributes extends Optional<ApartmentAttributes, 'id' | 'waterMeterId' | 'heatingMeterId' | 'gasMeterId' | 'electricityMeterId' | 'ownerId' | 'tenantId' | 'intercomCode' | 'mailboxNumber' | 'floorLevel' | 'hasBalcony' | 'hasParkingSpace' | 'parkingSpaceNumber' | 'isActive' | 'notes'> {}

export class Apartment extends Model<ApartmentAttributes, ApartmentCreationAttributes> implements ApartmentAttributes {
  public id!: string;
  public associationId!: string;
  public apartmentNumber!: string;
  public staircase!: string;
  public floor!: number;
  public surfaceArea!: number;
  public sharePercentage!: number;
  public numberOfOccupants!: number;
  public waterMeterId?: string;
  public heatingMeterId?: string;
  public gasMeterId?: string;
  public electricityMeterId?: string;
  public ownerId?: string;
  public tenantId?: string;
  public intercomCode?: string;
  public mailboxNumber?: string;
  public floorLevel?: number;
  public totalRooms!: number;
  public hasBalcony!: boolean;
  public hasParkingSpace!: boolean;
  public parkingSpaceNumber?: string;
  public isActive!: boolean;
  public notes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get displayName(): string {
    return `Apartament ${this.apartmentNumber}, Scara ${this.staircase}`;
  }

  public get fullIdentifier(): string {
    return `${this.staircase}-${this.apartmentNumber}`;
  }
}

Apartment.init(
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
    apartmentNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'apartment_number',
    },
    staircase: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'A',
    },
    floor: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    surfaceArea: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'surface_area',
    },
    sharePercentage: {
      type: DataTypes.DECIMAL(8, 4),
      allowNull: false,
      field: 'share_percentage',
    },
    numberOfOccupants: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'number_of_occupants',
    },
    waterMeterId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'water_meter_id',
    },
    heatingMeterId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'heating_meter_id',
    },
    gasMeterId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'gas_meter_id',
    },
    electricityMeterId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'electricity_meter_id',
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'owner_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'tenant_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    intercomCode: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'intercom_code',
    },
    mailboxNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'mailbox_number',
    },
    floorLevel: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'floor_level',
    },
    totalRooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2,
      field: 'total_rooms',
    },
    hasBalcony: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'has_balcony',
    },
    hasParkingSpace: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'has_parking_space',
    },
    parkingSpaceNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'parking_space_number',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'apartments',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['association_id', 'staircase', 'apartment_number'],
        unique: true,
      },
    ],
  }
);

export default Apartment;
