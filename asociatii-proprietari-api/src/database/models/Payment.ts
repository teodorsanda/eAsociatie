import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';
import { PaymentMethod } from './ApartmentCharge';

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled',
}

export enum PaymentSource {
  ONLINE = 'online',
  BANK_TRANSFER = 'bank_transfer',
  CASH = 'cash',
  DIRECT_DEBIT = 'direct_debit',
}

interface PaymentAttributes {
  id: string;
  associationId: string;
  apartmentId: string;
  ownerId: string;
  tenantId?: string;
  chargeId?: string;
  
  amount: number;
  currency: string;
  status: PaymentStatus;
  source: PaymentSource;
  method: PaymentMethod;
  
  // Stripe integration
  stripePaymentIntentId?: string;
  stripeChargeId?: string;
  stripeCustomerId?: string;
  
  // Bank transfer details
  bankReference?: string;
  transactionId?: string;
  
  // Payment breakdown
  principalAmount: number;
  penaltyAmount: number;
  advanceAmount: number;
  
  // Dates
  paymentDate: Date;
  processedAt?: Date;
  failedAt?: Date;
  
  // Receipt
  receiptNumber?: string;
  receiptIssuedAt?: Date;
  receiptFileUrl?: string;
  
  // Notes
  notes?: string;
  failureReason?: string;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface PaymentCreationAttributes extends Optional<PaymentAttributes, 'id' | 'tenantId' | 'chargeId' | 'stripePaymentIntentId' | 'stripeChargeId' | 'stripeCustomerId' | 'bankReference' | 'transactionId' | 'principalAmount' | 'penaltyAmount' | 'advanceAmount' | 'status' | 'processedAt' | 'failedAt' | 'receiptNumber' | 'receiptIssuedAt' | 'receiptFileUrl' | 'notes' | 'failureReason'> {}

export class Payment extends Model<PaymentAttributes, PaymentCreationAttributes> implements PaymentAttributes {
  public id!: string;
  public associationId!: string;
  public apartmentId!: string;
  public ownerId!: string;
  public tenantId?: string;
  public chargeId?: string;
  public amount!: number;
  public currency!: string;
  public status!: PaymentStatus;
  public source!: PaymentSource;
  public method!: PaymentMethod;
  public stripePaymentIntentId?: string;
  public stripeChargeId?: string;
  public stripeCustomerId?: string;
  public bankReference?: string;
  public transactionId?: string;
  public principalAmount!: number;
  public penaltyAmount!: number;
  public advanceAmount!: number;
  public paymentDate!: Date;
  public processedAt?: Date;
  public failedAt?: Date;
  public receiptNumber?: string;
  public receiptIssuedAt?: Date;
  public receiptFileUrl?: string;
  public notes?: string;
  public failureReason?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get isSuccessful(): boolean {
    return this.status === PaymentStatus.COMPLETED;
  }
}

Payment.init(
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
    chargeId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'charge_id',
      references: {
        model: 'apartment_charges',
        key: 'id',
      },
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
      type: DataTypes.ENUM(...Object.values(PaymentStatus)),
      allowNull: false,
      defaultValue: PaymentStatus.PENDING,
    },
    source: {
      type: DataTypes.ENUM(...Object.values(PaymentSource)),
      allowNull: false,
    },
    method: {
      type: DataTypes.ENUM(...Object.values(PaymentMethod)),
      allowNull: false,
      defaultValue: PaymentMethod.ONLINE_CARD,
    },
    stripePaymentIntentId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'stripe_payment_intent_id',
    },
    stripeChargeId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'stripe_charge_id',
    },
    stripeCustomerId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'stripe_customer_id',
    },
    bankReference: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'bank_reference',
    },
    transactionId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'transaction_id',
    },
    principalAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'principal_amount',
    },
    penaltyAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'penalty_amount',
    },
    advanceAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'advance_amount',
    },
    paymentDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'payment_date',
    },
    processedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'processed_at',
    },
    failedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'failed_at',
    },
    receiptNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'receipt_number',
    },
    receiptIssuedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'receipt_issued_at',
    },
    receiptFileUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'receipt_file_url',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    failureReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'failure_reason',
    },
  },
  {
    sequelize,
    tableName: 'payments',
    timestamps: true,
    underscored: true,
  }
);

export default Payment;
