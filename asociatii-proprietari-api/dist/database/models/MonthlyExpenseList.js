"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MonthlyExpenseList = exports.ExpenseListStatus = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var ExpenseListStatus;
(function (ExpenseListStatus) {
    ExpenseListStatus["DRAFT"] = "draft";
    ExpenseListStatus["PUBLISHED"] = "published";
    ExpenseListStatus["CLOSED"] = "closed";
    ExpenseListStatus["CANCELLED"] = "cancelled";
})(ExpenseListStatus || (exports.ExpenseListStatus = ExpenseListStatus = {}));
class MonthlyExpenseList extends sequelize_1.Model {
    get periodLabel() {
        const monthNames = [
            'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
            'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
        ];
        return `${monthNames[this.month - 1]} ${this.year}`;
    }
    get isOverdue() {
        return this.status === ExpenseListStatus.PUBLISHED && new Date() > this.paymentDeadline;
    }
}
exports.MonthlyExpenseList = MonthlyExpenseList;
MonthlyExpenseList.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    associationId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'association_id',
        references: {
            model: 'associations',
            key: 'id',
        },
    },
    year: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    month: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 12,
        },
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(ExpenseListStatus)),
        allowNull: false,
        defaultValue: ExpenseListStatus.DRAFT,
    },
    totalCommonExpenses: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'total_common_expenses',
    },
    totalIndividualExpenses: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'total_individual_expenses',
    },
    totalAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'total_amount',
    },
    publishedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'published_at',
    },
    dueDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
        field: 'due_date',
    },
    paymentDeadline: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
        field: 'payment_deadline',
    },
    notes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    createdById: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'created_by_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'monthly_expense_lists',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            unique: true,
            fields: ['association_id', 'year', 'month'],
        },
    ],
});
exports.default = MonthlyExpenseList;
//# sourceMappingURL=MonthlyExpenseList.js.map