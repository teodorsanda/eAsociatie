import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';
import bcrypt from 'bcryptjs';

interface ManagementCompanyAttributes {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  registrationNumber: string; // Cod Fiscal
  bankName: string;
  bankAccount: string;
 iban: string;
  logo?: string;
  isActive: boolean;
  mfaEnabled: boolean;
  mfaSecret?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ManagementCompanyCreationAttributes extends Optional<ManagementCompanyAttributes, 'id' | 'logo' | 'isActive' | 'mfaEnabled'> {}

export class ManagementCompany extends Model<ManagementCompanyAttributes, ManagementCompanyCreationAttributes> implements ManagementCompanyAttributes {
  public id!: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public address!: string;
  public registrationNumber!: string;
  public bankName!: string;
  public bankAccount!: string;
  public iban!: string;
  public logo?: string;
  public isActive!: boolean;
  public mfaEnabled!: boolean;
  public mfaSecret?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ManagementCompany.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    registrationNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'registration_number',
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
    logo: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
    mfaEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'mfa_enabled',
    },
    mfaSecret: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'mfa_secret',
    },
  },
  {
    sequelize,
    tableName: 'management_companies',
    timestamps: true,
    underscored: true,
  }
);

export default ManagementCompany;
