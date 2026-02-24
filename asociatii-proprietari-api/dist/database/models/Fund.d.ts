import { Model, Optional } from 'sequelize';
export declare enum FundType {
    WORKING_CAPITAL = "working_capital",// Fond de rulment
    REPAIRS = "repairs",// Fond de reparatii
    PENALTIES = "penalties",// Fond de penalitati
    SPECIAL = "special"
}
export declare enum FundTransactionType {
    DEPOSIT = "deposit",
    WITHDRAWAL = "withdrawal",
    ADJUSTMENT = "adjustment",
    INTEREST = "interest",
    PENALTY_ALLOCATION = "penalty_allocation"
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
interface FundCreationAttributes extends Optional<FundAttributes, 'id' | 'description' | 'targetAmount' | 'isActive'> {
}
export declare class Fund extends Model<FundAttributes, FundCreationAttributes> implements FundAttributes {
    id: string;
    associationId: string;
    name: string;
    type: FundType;
    description?: string;
    currentBalance: number;
    targetAmount?: number;
    isActive: boolean;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}
export default Fund;
//# sourceMappingURL=Fund.d.ts.map