import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum AssociationType {
  OWNERS_ASSOCIATION = 'owners_association',       // Asociatie de Proprietari
  TENANTS_ASSOCIATION = 'tenants_association',     // Asociatie de Locatari
}

export enum AccountingType {
  SIMPLE_ENTRY = 'simple_entry',     // Contabilitate in partida simpla
  DOUBLE_ENTRY = 'double_entry',     // Contabilitate in partida dubla
}

interface AssociationAttributes {
  id: string;
  managementCompanyId: string;
  name: string;
  type: AssociationType;
  registrationNumber: string; // Cod Fiscal
  address: string;
  city: string;
  county: string;
  postalCode: string;
  buildingNumber: string;
  staircases: number; // Numar de scari
  totalApartments: number;
  totalRegisteredResidents: number;
  buildYear?: number;
  constructionType?: string;
  heatingType?: string;
  bankName: string;
  bankAccount: string;
  iban: string;
  presidentName: string;
  presidentPhone: string;
  presidentEmail: string;
  administratorName: string;
  administratorPhone: string;
  administratorEmail: string;
  accountingType: AccountingType;
  penaltyGracePeriodDays: number;
  penaltyDailyRate: number;
  currency: string;
  logo?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AssociationCreationAttributes extends Optional<AssociationAttributes, 'id' | 'logo' | 'isActive' | 'totalApartments' | 'totalRegisteredResidents' | 'buildYear' | 'constructionType' | 'heatingType' | 'penaltyGracePeriodDays' | 'penaltyDailyRate'> {}

export class Association extends Model<AssociationAttributes, AssociationCreationAttributes> implements AssociationAttributes {
  public id!: string;
  public managementCompanyId!: string;
  public name!: string;
  public type!: AssociationType;
  public registrationNumber!: string;
  public address!: string;
  public city!: string;
  public county!: string;
  public postalCode!: string;
  public buildingNumber!: string;
  public staircases!: number;
  public totalApartments!: number;
  public totalRegisteredResidents!: number;
  public buildYear?: number;
  public constructionType?: string;
  public heatingType?: string;
  public bankName!: string;
  public bankAccount!: string;
  public iban!: string;
  public presidentName!: string;
  public presidentPhone!: string;
  public presidentEmail!: string;
  public administratorName!: string;
  public administratorPhone!: string;
  public administratorEmail!: string;
  public accountingType!: AccountingType;
  public penaltyGracePeriodDays!: number;
  public penaltyDailyRate!: number;
  public currency!: string;
  public logo?: string;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get fullAddress(): string {
    return `${this.address}, ${this.buildingNumber}, ${this.city}, ${this.county}, ${this.postalCode}`;
  }
}

Association.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    managementCompanyId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'management_company_id',
      references: {
        model: 'management_companies',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(...Object.values(AssociationType)),
      allowNull: false,
      defaultValue: AssociationType.OWNERS_ASSOCIATION,
    },
    registrationNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'registration_number',
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    county: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    postalCode: {
      type: DataTypes.STRING(10),
      allowNull: false,
      field: 'postal_code',
    },
    buildingNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'building_number',
    },
    staircases: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    totalApartments: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_apartments',
    },
    totalRegisteredResidents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_registered_residents',
    },
    buildYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'build_year',
    },
    constructionType: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'construction_type',
    },
    heatingType: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'heating_type',
    },
    bankName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'bank_name',
    },
    bankAccount: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'bank_account',
    },
    iban: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    presidentName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'president_name',
    },
    presidentPhone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'president_phone',
    },
    presidentEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'president_email',
    },
    administratorName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'administrator_name',
    },
    administratorPhone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'administrator_phone',
    },
    administratorEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'administrator_email',
    },
    accountingType: {
      type: DataTypes.ENUM(...Object.values(AccountingType)),
      allowNull: false,
      defaultValue: AccountingType.SIMPLE_ENTRY,
      field: 'accounting_type',
    },
    penaltyGracePeriodDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
      field: 'penalty_grace_period_days',
    },
    penaltyDailyRate: {
      type: DataTypes.DECIMAL(5, 4),
      allowNull: false,
      defaultValue: 0.002,
      field: 'penalty_daily_rate',
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'RON',
    },
    logo: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    tableName: 'associations',
    timestamps: true,
    underscored: true,
  }
);

export default Association;
