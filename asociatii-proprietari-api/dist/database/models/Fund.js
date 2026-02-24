"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Fund = exports.FundTransactionType = exports.FundType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var FundType;
(function (FundType) {
    FundType["WORKING_CAPITAL"] = "working_capital";
    FundType["REPAIRS"] = "repairs";
    FundType["PENALTIES"] = "penalties";
    FundType["SPECIAL"] = "special";
})(FundType || (exports.FundType = FundType = {}));
var FundTransactionType;
(function (FundTransactionType) {
    FundTransactionType["DEPOSIT"] = "deposit";
    FundTransactionType["WITHDRAWAL"] = "withdrawal";
    FundTransactionType["ADJUSTMENT"] = "adjustment";
    FundTransactionType["INTEREST"] = "interest";
    FundTransactionType["PENALTY_ALLOCATION"] = "penalty_allocation";
})(FundTransactionType || (exports.FundTransactionType = FundTransactionType = {}));
class Fund extends sequelize_1.Model {
}
exports.Fund = Fund;
Fund.init({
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
    name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(FundType)),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    currentBalance: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'current_balance',
    },
    targetAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: true,
        field: 'target_amount',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'funds',
    timestamps: true,
    underscored: true,
});
exports.default = Fund;
//# sourceMappingURL=Fund.js.map