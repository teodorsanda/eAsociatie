import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum UtilityType {
  WATER = 'water',
  GAS = 'gas',
  ELECTRICITY = 'electricity',
  HEATING = 'heating',
  SEWAGE = 'sewage',
  WASTE = 'waste',
  OTHER = 'other',
}

export enum UtilityPaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIALLY_PAID = 'partially_paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum PaymentFrequency {
  MONTHLY = 'monthly',
  BIMONTHLY = 'bimonthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

interface UtilityPaymentAttributes {
  id: string;
  associationId: string;
  apartmentId: string;
  ownerId: string;
  tenantId?: string;
  
  // Utility type
  utilityType: UtilityType;
  
  // Billing period
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  
  // Meter reading
  previousReading?: number;
  currentReading?: number;
  consumption?: number;
  meterId?: string;
  
  // Amount
  amount: number;
  currency: string;
  status: UtilityPaymentStatus;
  
  // Due date (for admin-set due dates)
  dueDate: Date;
  paymentDeadline?: Date;
  
  // Payment tracking
  paidAmount: number;
  paidAt?: Date;
  paymentMethod?: string;
  paymentReference?: string;
  
  // Fractional payment support
  isFractionalPayment: boolean;
  totalInstallments?: number;
  currentInstallment?: number;
  installmentAmount?: number;
  
  // Notes
  notes?: string;
  
  // Admin created
  createdById?: string;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface UtilityPaymentCreationAttributes extends Optional<UtilityPaymentAttributes, 'id' | 'tenantId' | 'previousReading' | 'currentReading' | 'consumption' | 'meterId' | 'paidAmount' | 'paidAt' | 'paymentMethod' | 'paymentReference' | 'isFractionalPayment' | 'totalInstallments' | 'currentInstallment' | 'installmentAmount' | 'notes' | 'createdById'> {}

export class UtilityPayment extends Model<UtilityPaymentAttributes, UtilityPaymentCreationAttributes> implements UtilityPaymentAttributes {
  public id!: string;
  public associationId!: string;
  public apartmentId!: string;
  public ownerId!: string;
  public tenantId?: string;
  public utilityType!: UtilityType;
  public billingPeriodStart!: Date;
  public billingPeriodEnd!: Date;
  public previousReading?: number;
  public currentReading?: number;
  public consumption?: number;
  public meterId?: string;
  public amount!: number;
  public currency!: string;
  public status!: UtilityPaymentStatus;
  public dueDate!: Date;
  public paymentDeadline?: Date;
  public paidAmount!: number;
  public paidAt?: Date;
  public paymentMethod?: string;
  public paymentReference?: string;
  public isFractionalPayment!: boolean;
  public totalInstallments?: number;
  public currentInstallment?: number;
  public installmentAmount?: number;
  public notes?: string;
  public createdById?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get isPaid(): boolean {
    return this.status === UtilityPaymentStatus.PAID;
  }

  public get isOverdue(): boolean {
    return this.status === UtilityPaymentStatus.OVERDUE || 
           (this.status !== UtilityPaymentStatus.PAID && new Date() > this.dueDate);
  }

  public get remainingAmount(): number {
    return this.amount - this.paidAmount;
  }

  public get isFractionalComplete(): boolean {
    if (!this.isFractionalPayment) return true;
    return this.currentInstallment === this.totalInstallments;
  }
}

UtilityPayment.init(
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
    utilityType: {
      type: DataTypes.ENUM(...Object.values(UtilityType)),
      allowNull: false,
      field: 'utility_type',
    },
    billingPeriodStart: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'billing_period_start',
    },
    billingPeriodEnd: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'billing_period_end',
    },
    previousReading: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: 'previous_reading',
    },
    currentReading: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: 'current_reading',
    },
    consumption: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    meterId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'meter_id',
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'RON',
    },
    status: {
      type: DataTypes.ENUM(...Object.values(UtilityPaymentStatus)),
      allowNull: false,
      defaultValue: UtilityPaymentStatus.PENDING,
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'due_date',
    },
    paymentDeadline: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'payment_deadline',
    },
    paidAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'paid_amount',
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'paid_at',
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'payment_method',
    },
    paymentReference: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'payment_reference',
    },
    isFractionalPayment: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_fractional_payment',
    },
    totalInstallments: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'total_installments',
    },
    currentInstallment: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1,
      field: 'current_installment',
    },
    installmentAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: 'installment_amount',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'created_by_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'utility_payments',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['association_id', 'apartment_id'],
      },
      {
        fields: ['association_id', 'utility_type', 'billing_period_start'],
      },
      {
        fields: ['status', 'due_date'],
      },
    ],
  }
);

export default UtilityPayment;
