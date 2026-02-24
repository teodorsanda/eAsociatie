import { Model, Optional } from 'sequelize';
export declare enum ExpenseListStatus {
    DRAFT = "draft",
    PUBLISHED = "published",
    CLOSED = "closed",
    CANCELLED = "cancelled"
}
interface MonthlyExpenseListAttributes {
    id: string;
    associationId: string;
    year: number;
    month: number;
    status: ExpenseListStatus;
    totalCommonExpenses: number;
    totalIndividualExpenses: number;
    totalAmount: number;
    publishedAt?: Date;
    dueDate: Date;
    paymentDeadline: Date;
    notes?: string;
    createdById: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface MonthlyExpenseListCreationAttributes extends Optional<MonthlyExpenseListAttributes, 'id' | 'status' | 'totalCommonExpenses' | 'totalIndividualExpenses' | 'totalAmount' | 'publishedAt' | 'notes'> {
}
export declare class MonthlyExpenseList extends Model<MonthlyExpenseListAttributes, MonthlyExpenseListCreationAttributes> implements MonthlyExpenseListAttributes {
    id: string;
    associationId: string;
    year: number;
    month: number;
    status: ExpenseListStatus;
    totalCommonExpenses: number;
    totalIndividualExpenses: number;
    totalAmount: number;
    publishedAt?: Date;
    dueDate: Date;
    paymentDeadline: Date;
    notes?: string;
    createdById: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get periodLabel(): string;
    get isOverdue(): boolean;
}
export default MonthlyExpenseList;
//# sourceMappingURL=MonthlyExpenseList.d.ts.map