import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum VendorCategory {
  PLUMBING = 'plumbing',
  ELECTRICAL = 'electrical',
  HEATING = 'heating',
  ELEVATOR = 'elevator',
  CLEANING = 'cleaning',
  SECURITY = 'security',
  LANDSCAPING = 'landscaping',
  INSURANCE = 'insurance',
  LEGAL = 'legal',
  ACCOUNTING = 'accounting',
  OTHER = 'other',
}

export enum VendorStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLACKLISTED = 'blacklisted',
}

interface VendorAttributes {
  id: string;
  associationId?: string; // Optional - can be a global vendor
  
  name: string;
  category: VendorCategory;
  status: VendorStatus;
  
  // Contact
  contactPerson?: string;
  email: string;
  phone: string;
  address?: string;
  
  // Business
  registrationNumber?: string;
  taxId?: string;
  bankName?: string;
  bankAccount?: string;
  iban?: string;
  
  // Service info
  serviceDescription?: string;
  hourlyRate?: number;
  contractNumber?: string;
  contractStartDate?: Date;
  contractEndDate?: Date;
  
  // Rating
  rating?: number;
  totalJobs: number;
  totalSpent: number;
  
  // Notes
  notes?: string;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface VendorCreationAttributes extends Optional<VendorAttributes, 'id' | 'associationId' | 'contactPerson' | 'address' | 'registrationNumber' | 'taxId' | 'bankName' | 'bankAccount' | 'iban' | 'serviceDescription' | 'hourlyRate' | 'contractNumber' | 'contractStartDate' | 'contractEndDate' | 'rating' | 'totalJobs' | 'totalSpent' | 'notes'> {}

export class Vendor extends Model<VendorAttributes, VendorCreationAttributes> implements VendorAttributes {
  public id!: string;
  public associationId?: string;
  public name!: string;
  public category!: VendorCategory;
  public status!: VendorStatus;
  public contactPerson?: string;
  public email!: string;
  public phone!: string;
  public address?: string;
  public registrationNumber?: string;
  public taxId?: string;
  public bankName?: string;
  public bankAccount?: string;
  public iban?: string;
  public serviceDescription?: string;
  public hourlyRate?: number;
  public contractNumber?: string;
  public contractStartDate?: Date;
  public contractEndDate?: Date;
  public rating?: number;
  public totalJobs!: number;
  public totalSpent!: number;
  public notes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Vendor.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    associationId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'association_id',
      references: {
        model: 'associations',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(...Object.values(VendorCategory)),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(VendorStatus)),
      allowNull: false,
      defaultValue: VendorStatus.ACTIVE,
    },
    contactPerson: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'contact_person',
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    registrationNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'registration_number',
    },
    taxId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'tax_id',
    },
    bankName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'bank_name',
    },
    bankAccount: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'bank_account',
    },
    iban: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    serviceDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'service_description',
    },
    hourlyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'hourly_rate',
    },
    contractNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'contract_number',
    },
    contractStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'contract_start_date',
    },
    contractEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'contract_end_date',
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
    },
    totalJobs: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_jobs',
    },
    totalSpent: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'total_spent',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'vendors',
    timestamps: true,
    underscored: true,
  }
);

export default Vendor;
