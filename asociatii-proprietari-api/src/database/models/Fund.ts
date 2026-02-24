import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum FundType {
  WORKING_CAPITAL = 'working_capital',   // Fond de rulment
  REPAIRS = 'repairs',                   // Fond de reparatii
  PENALTIES = 'penalties',               // Fond de penalitati
  SPECIAL = 'special',                   // Fonduri speciale
}

export enum FundTransactionType {
  DEPOSIT = 'deposit',
  WITHDRAWAL = 'withdrawal',
  ADJUSTMENT = 'adjustment',
  INTEREST = 'interest',
  PENALTY_ALLOCATION = 'penalty_allocation',
}

interface FundAttributes {
  id: string;
  associationId: string;
  name: string;
  type: FundType;
  description?: string;
  currentBalance: number;
  targetAmount?: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface FundCreationAttributes extends Optional<FundAttributes, 'id' | 'description' | 'targetAmount' | 'isActive'> {}

export class Fund extends Model<FundAttributes, FundCreationAttributes> implements FundAttributes {
  public id!: string;
  public associationId!: string;
  public name!: string;
  public type!: FundType;
  public description?: string;
  public currentBalance!: number;
  public targetAmount?: number;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Fund.init(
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(...Object.values(FundType)),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    currentBalance: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'current_balance',
    },
    targetAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: 'target_amount',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    tableName: 'funds',
    timestamps: true,
    underscored: true,
  }
);

export default Fund;