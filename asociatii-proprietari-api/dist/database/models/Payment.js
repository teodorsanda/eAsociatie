"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Payment = exports.PaymentSource = exports.PaymentStatus = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
const ApartmentCharge_1 = require("./ApartmentCharge");
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["PROCESSING"] = "processing";
    PaymentStatus["COMPLETED"] = "completed";
    PaymentStatus["FAILED"] = "failed";
    PaymentStatus["REFUNDED"] = "refunded";
    PaymentStatus["CANCELLED"] = "cancelled";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
var PaymentSource;
(function (PaymentSource) {
    PaymentSource["ONLINE"] = "online";
    PaymentSource["BANK_TRANSFER"] = "bank_transfer";
    PaymentSource["CASH"] = "cash";
    PaymentSource["DIRECT_DEBIT"] = "direct_debit";
})(PaymentSource || (exports.PaymentSource = PaymentSource = {}));
class Payment extends sequelize_1.Model {
    get isSuccessful() {
        return this.status === PaymentStatus.COMPLETED;
    }
}
exports.Payment = Payment;
Payment.init({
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
    chargeId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'charge_id',
        references: {
            model: 'apartment_charges',
            key: 'id',
        },
    },
    amount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
    },
    currency: {
        type: sequelize_1.DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'RON',
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(PaymentStatus)),
        allowNull: false,
        defaultValue: PaymentStatus.PENDING,
    },
    source: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(PaymentSource)),
        allowNull: false,
    },
    method: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(ApartmentCharge_1.PaymentMethod)),
        allowNull: false,
        defaultValue: ApartmentCharge_1.PaymentMethod.ONLINE_CARD,
    },
    stripePaymentIntentId: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'stripe_payment_intent_id',
    },
    stripeChargeId: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'stripe_charge_id',
    },
    stripeCustomerId: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'stripe_customer_id',
    },
    bankReference: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'bank_reference',
    },
    transactionId: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'transaction_id',
    },
    principalAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'principal_amount',
    },
    penaltyAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'penalty_amount',
    },
    advanceAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'advance_amount',
    },
    paymentDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
        field: 'payment_date',
    },
    processedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'processed_at',
    },
    failedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'failed_at',
    },
    receiptNumber: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'receipt_number',
    },
    receiptIssuedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'receipt_issued_at',
    },
    receiptFileUrl: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
        field: 'receipt_file_url',
    },
    notes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    failureReason: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
        field: 'failure_reason',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'payments',
    timestamps: true,
    underscored: true,
});
exports.default = Payment;
//# sourceMappingURL=Payment.js.map