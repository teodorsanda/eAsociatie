import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum ExpenseListStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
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

interface MonthlyExpenseListCreationAttributes extends Optional<MonthlyExpenseListAttributes, 'id' | 'status' | 'totalCommonExpenses' | 'totalIndividualExpenses' | 'totalAmount' | 'publishedAt' | 'notes'> {}

export class MonthlyExpenseList extends Model<MonthlyExpenseListAttributes, MonthlyExpenseListCreationAttributes> implements MonthlyExpenseListAttributes {
  public id!: string;
  public associationId!: string;
  public year!: number;
  public month!: number;
  public status!: ExpenseListStatus;
  public totalCommonExpenses!: number;
  public totalIndividualExpenses!: number;
  public totalAmount!: number;
  public publishedAt?: Date;
  public dueDate!: Date;
  public paymentDeadline!: Date;
  public notes?: string;
  public createdById!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get periodLabel(): string {
    const monthNames = [
      'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
      'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
    ];
    return `${monthNames[this.month - 1]} ${this.year}`;
  }

  public get isOverdue(): boolean {
    return this.status === ExpenseListStatus.PUBLISHED && new Date() > this.paymentDeadline;
  }
}

MonthlyExpenseList.init(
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
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 12,
      },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ExpenseListStatus)),
      allowNull: false,
      defaultValue: ExpenseListStatus.DRAFT,
    },
    totalCommonExpenses: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'total_common_expenses',
    },
    totalIndividualExpenses: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'total_individual_expenses',
    },
    totalAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'total_amount',
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'published_at',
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
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'monthly_expense_lists',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['association_id', 'year', 'month'],
      },
    ],
  }
);

export default MonthlyExpenseList;
