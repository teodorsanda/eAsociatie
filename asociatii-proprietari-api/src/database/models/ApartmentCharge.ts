import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum ChargeStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIALLY_PAID = 'partially_paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CASH = 'cash',
  BANK_TRANSFER = 'bank_transfer',
  ONLINE_CARD = 'online_card',
  DIRECT_DEBIT = 'direct_debit',
}

interface ApartmentChargeAttributes {
  id: string;
  expenseListId: string;
  apartmentId: string;
  ownerId: string;
  tenantId?: string;
  
  // Share-based charges (calculated from expense items)
  sharePercentage: number;
  shareAmount: number;
  
  // Per-person charges
  numberOfPersons: number;
  personsAmount: number;
  
  // Per-apartment charges
  perApartmentAmount: number;
  
  // Metered consumption charges
  meterReadingId?: string;
  consumptionAmount: number;
  
  // Total
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  
  // Status
  status: ChargeStatus;
  
  // Due dates
  dueDate: Date;
  paymentDeadline: Date;
  paidAt?: Date;
  
  // Penalties
  penaltyAmount: number;
  penaltyCalculatedAt?: Date;
  
  // Notes
  notes?: string;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface ApartmentChargeCreationAttributes extends Optional<ApartmentChargeAttributes, 'id' | 'tenantId' | 'paidAmount' | 'remainingAmount' | 'status' | 'paidAt' | 'penaltyAmount' | 'penaltyCalculatedAt' | 'notes'> {}

export class ApartmentCharge extends Model<ApartmentChargeAttributes, ApartmentChargeCreationAttributes> implements ApartmentChargeAttributes {
  public id!: string;
  public expenseListId!: string;
  public apartmentId!: string;
  public ownerId!: string;
  public tenantId?: string;
  public sharePercentage!: number;
  public shareAmount!: number;
  public numberOfPersons!: number;
  public personsAmount!: number;
  public perApartmentAmount!: number;
  public meterReadingId?: string;
  public consumptionAmount!: number;
  public totalAmount!: number;
  public paidAmount!: number;
  public remainingAmount!: number;
  public status!: ChargeStatus;
  public dueDate!: Date;
  public paymentDeadline!: Date;
  public paidAt?: Date;
  public penaltyAmount!: number;
  public penaltyCalculatedAt?: Date;
  public notes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get isPaid(): boolean {
    return this.status === ChargeStatus.PAID;
  }

  public get isOverdue(): boolean {
    return this.status === ChargeStatus.OVERDUE || 
           (this.status !== ChargeStatus.PAID && new Date() > this.paymentDeadline);
  }

  public get totalWithPenalties(): number {
    return this.totalAmount + this.penaltyAmount;
  }
}

ApartmentCharge.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    expenseListId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'expense_list_id',
      references: {
        model: 'monthly_expense_lists',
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
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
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
    sharePercentage: {
      type: DataTypes.DECIMAL(8, 4),
      allowNull: false,
      field: 'share_percentage',
    },
    shareAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'share_amount',
    },
    numberOfPersons: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'number_of_persons',
    },
    personsAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'persons_amount',
    },
    perApartmentAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'per_apartment_amount',
    },
    meterReadingId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'meter_reading_id',
    },
    consumptionAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'consumption_amount',
    },
    totalAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'total_amount',
    },
    paidAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'paid_amount',
    },
    remainingAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'remaining_amount',
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ChargeStatus)),
      allowNull: false,
      defaultValue: ChargeStatus.PENDING,
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'due_date',
    },
    paymentDeadline: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'payment_deadline',
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'paid_at',
    },
    penaltyAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'penalty_amount',
    },
    penaltyCalculatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'penalty_calculated_at',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'apartment_charges',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['apartment_id', 'expense_list_id'],
        unique: true,
      },
    ],
  }
);

export default ApartmentCharge;
