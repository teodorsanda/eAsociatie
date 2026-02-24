import { Model, Optional } from 'sequelize';
import { PaymentMethod } from './ApartmentCharge';
export declare enum PaymentStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed",
    REFUNDED = "refunded",
    CANCELLED = "cancelled"
}
export declare enum PaymentSource {
    ONLINE = "online",
    BANK_TRANSFER = "bank_transfer",
    CASH = "cash",
    DIRECT_DEBIT = "direct_debit"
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
    stripePaymentIntentId?: string;
    stripeChargeId?: string;
    stripeCustomerId?: string;
    bankReference?: string;
    transactionId?: string;
    principalAmount: number;
    penaltyAmount: number;
    advanceAmount: number;
    paymentDate: Date;
    processedAt?: Date;
    failedAt?: Date;
    receiptNumber?: string;
    receiptIssuedAt?: Date;
    receiptFileUrl?: string;
    notes?: string;
    failureReason?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface PaymentCreationAttributes extends Optional<PaymentAttributes, 'id' | 'tenantId' | 'chargeId' | 'stripePaymentIntentId' | 'stripeChargeId' | 'stripeCustomerId' | 'bankReference' | 'transactionId' | 'principalAmount' | 'penaltyAmount' | 'advanceAmount' | 'status' | 'processedAt' | 'failedAt' | 'receiptNumber' | 'receiptIssuedAt' | 'receiptFileUrl' | 'notes' | 'failureReason'> {
}
export declare class Payment extends Model<PaymentAttributes, PaymentCreationAttributes> implements PaymentAttributes {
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
    stripePaymentIntentId?: string;
    stripeChargeId?: string;
    stripeCustomerId?: string;
    bankReference?: string;
    transactionId?: string;
    principalAmount: number;
    penaltyAmount: number;
    advanceAmount: number;
    paymentDate: Date;
    processedAt?: Date;
    failedAt?: Date;
    receiptNumber?: string;
    receiptIssuedAt?: Date;
    receiptFileUrl?: string;
    notes?: string;
    failureReason?: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get isSuccessful(): boolean;
}
export default Payment;
//# sourceMappingURL=Payment.d.ts.map