"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApartmentCharge = exports.PaymentMethod = exports.ChargeStatus = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var ChargeStatus;
(function (ChargeStatus) {
    ChargeStatus["PENDING"] = "pending";
    ChargeStatus["PAID"] = "paid";
    ChargeStatus["PARTIALLY_PAID"] = "partially_paid";
    ChargeStatus["OVERDUE"] = "overdue";
    ChargeStatus["CANCELLED"] = "cancelled";
})(ChargeStatus || (exports.ChargeStatus = ChargeStatus = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["CASH"] = "cash";
    PaymentMethod["BANK_TRANSFER"] = "bank_transfer";
    PaymentMethod["ONLINE_CARD"] = "online_card";
    PaymentMethod["DIRECT_DEBIT"] = "direct_debit";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
class ApartmentCharge extends sequelize_1.Model {
    get isPaid() {
        return this.status === ChargeStatus.PAID;
    }
    get isOverdue() {
        return this.status === ChargeStatus.OVERDUE ||
            (this.status !== ChargeStatus.PAID && new Date() > this.paymentDeadline);
    }
    get totalWithPenalties() {
        return this.totalAmount + this.penaltyAmount;
    }
}
exports.ApartmentCharge = ApartmentCharge;
ApartmentCharge.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    expenseListId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'expense_list_id',
        references: {
            model: 'monthly_expense_lists',
            key: 'id',
        },
    },
    apartmentId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'apartment_id',
        references: {
            model: 'apartments',
            key: 'id',
        },
    },
    ownerId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'owner_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    tenantId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'tenant_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    sharePercentage: {
        type: sequelize_1.DataTypes.DECIMAL(8, 4),
        allowNull: false,
        field: 'share_percentage',
    },
    shareAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'share_amount',
    },
    numberOfPersons: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: 'number_of_persons',
    },
    personsAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'persons_amount',
    },
    perApartmentAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'per_apartment_amount',
    },
    meterReadingId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'meter_reading_id',
    },
    consumptionAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'consumption_amount',
    },
    totalAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'total_amount',
    },
    paidAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'paid_amount',
    },
    remainingAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'remaining_amount',
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(ChargeStatus)),
        allowNull: false,
        defaultValue: ChargeStatus.PENDING,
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
    paidAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'paid_at',
    },
    penaltyAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'penalty_amount',
    },
    penaltyCalculatedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'penalty_calculated_at',
    },
    notes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'apartment_charges',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            fields: ['apartment_id', 'expense_list_id'],
            unique: true,
        },
    ],
});
exports.default = ApartmentCharge;
//# sourceMappingURL=ApartmentCharge.js.map