import { Model, Optional } from 'sequelize';
export declare enum ChargeStatus {
    PENDING = "pending",
    PAID = "paid",
    PARTIALLY_PAID = "partially_paid",
    OVERDUE = "overdue",
    CANCELLED = "cancelled"
}
export declare enum PaymentMethod {
    CASH = "cash",
    BANK_TRANSFER = "bank_transfer",
    ONLINE_CARD = "online_card",
    DIRECT_DEBIT = "direct_debit"
}
interface ApartmentChargeAttributes {
    id: string;
    expenseListId: string;
    apartmentId: string;
    ownerId: string;
    tenantId?: string;
    sharePercentage: number;
    shareAmount: number;
    numberOfPersons: number;
    personsAmount: number;
    perApartmentAmount: number;
    meterReadingId?: string;
    consumptionAmount: number;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    status: ChargeStatus;
    dueDate: Date;
    paymentDeadline: Date;
    paidAt?: Date;
    penaltyAmount: number;
    penaltyCalculatedAt?: Date;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface ApartmentChargeCreationAttributes extends Optional<ApartmentChargeAttributes, 'id' | 'tenantId' | 'paidAmount' | 'remainingAmount' | 'status' | 'paidAt' | 'penaltyAmount' | 'penaltyCalculatedAt' | 'notes'> {
}
export declare class ApartmentCharge extends Model<ApartmentChargeAttributes, ApartmentChargeCreationAttributes> implements ApartmentChargeAttributes {
    id: string;
    expenseListId: string;
    apartmentId: string;
    ownerId: string;
    tenantId?: string;
    sharePercentage: number;
    shareAmount: number;
    numberOfPersons: number;
    personsAmount: number;
    perApartmentAmount: number;
    meterReadingId?: string;
    consumptionAmount: number;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    status: ChargeStatus;
    dueDate: Date;
    paymentDeadline: Date;
    paidAt?: Date;
    penaltyAmount: number;
    penaltyCalculatedAt?: Date;
    notes?: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get isPaid(): boolean;
    get isOverdue(): boolean;
    get totalWithPenalties(): number;
}
export default ApartmentCharge;
//# sourceMappingURL=ApartmentCharge.d.ts.map