"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseLineItem = exports.ExpenseVATType = exports.ExpenseCategory = exports.ExpenseAllocationType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var ExpenseAllocationType;
(function (ExpenseAllocationType) {
    ExpenseAllocationType["SHARE_PERCENTAGE"] = "share_percentage";
    ExpenseAllocationType["NUMBER_OF_PERSONS"] = "number_of_persons";
    ExpenseAllocationType["PER_APARTMENT"] = "per_apartment";
    ExpenseAllocationType["METERED_CONSUMPTION"] = "metered_consumption";
})(ExpenseAllocationType || (exports.ExpenseAllocationType = ExpenseAllocationType = {}));
var ExpenseCategory;
(function (ExpenseCategory) {
    ExpenseCategory["BUILDING_INSURANCE"] = "building_insurance";
    ExpenseCategory["ELEVATOR_MAINTENANCE"] = "elevator_maintenance";
    ExpenseCategory["STRUCTURAL_REPAIRS"] = "structural_repairs";
    ExpenseCategory["COMMON_AREA_CLEANING"] = "common_area_cleaning";
    ExpenseCategory["GARBAGE_COLLECTION"] = "garbage_collection";
    ExpenseCategory["COLD_WATER"] = "cold_water";
    ExpenseCategory["HOT_WATER"] = "hot_water";
    ExpenseCategory["HEATING"] = "heating";
    ExpenseCategory["ELECTRICITY"] = "electricity";
    ExpenseCategory["GAS"] = "gas";
    ExpenseCategory["INTERCOM"] = "intercom";
    ExpenseCategory["MAILBOX"] = "mailbox";
    ExpenseCategory["BUILDING_REPAIRS"] = "building_repairs";
    ExpenseCategory["PAINTING"] = "painting";
    ExpenseCategory["GARDEN_MAINTENANCE"] = "garden_maintenance";
    ExpenseCategory["SECURITY"] = "security";
    ExpenseCategory["OTHER"] = "other";
})(ExpenseCategory || (exports.ExpenseCategory = ExpenseCategory = {}));
var ExpenseVATType;
(function (ExpenseVATType) {
    ExpenseVATType["NONE"] = "none";
    ExpenseVATType["STANDARD"] = "standard";
    ExpenseVATType["REDUCED"] = "reduced";
})(ExpenseVATType || (exports.ExpenseVATType = ExpenseVATType = {}));
class ExpenseLineItem extends sequelize_1.Model {
    get netAmount() {
        return this.totalAmount - this.vatAmount;
    }
    get totalWithVAT() {
        return this.totalAmount;
    }
}
exports.ExpenseLineItem = ExpenseLineItem;
ExpenseLineItem.init({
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
    name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    category: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(ExpenseCategory)),
        allowNull: false,
    },
    allocationType: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(ExpenseAllocationType)),
        allowNull: false,
        field: 'allocation_type',
    },
    totalAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        field: 'total_amount',
    },
    vatType: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(ExpenseVATType)),
        allowNull: false,
        defaultValue: ExpenseVATType.NONE,
        field: 'vat_type',
    },
    vatAmount: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'vat_amount',
    },
    vatPercentage: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'vat_percentage',
    },
    invoiceNumber: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'invoice_number',
    },
    invoiceDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: true,
        field: 'invoice_date',
    },
    vendorName: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'vendor_name',
    },
    meterId: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'meter_id',
    },
    previousReading: {
        type: sequelize_1.DataTypes.DECIMAL(10, 2),
        allowNull: true,
        field: 'previous_reading',
    },
    currentReading: {
        type: sequelize_1.DataTypes.DECIMAL(10, 2),
        allowNull: true,
        field: 'current_reading',
    },
    consumption: {
        type: sequelize_1.DataTypes.DECIMAL(10, 2),
        allowNull: true,
    },
    unitPrice: {
        type: sequelize_1.DataTypes.DECIMAL(10, 4),
        allowNull: true,
        field: 'unit_price',
    },
    isPublished: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_published',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'expense_line_items',
    timestamps: true,
    underscored: true,
});
exports.default = ExpenseLineItem;
//# sourceMappingURL=ExpenseLineItem.js.map