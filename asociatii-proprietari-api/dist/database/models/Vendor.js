"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Vendor = exports.VendorStatus = exports.VendorCategory = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var VendorCategory;
(function (VendorCategory) {
    VendorCategory["PLUMBING"] = "plumbing";
    VendorCategory["ELECTRICAL"] = "electrical";
    VendorCategory["HEATING"] = "heating";
    VendorCategory["ELEVATOR"] = "elevator";
    VendorCategory["CLEANING"] = "cleaning";
    VendorCategory["SECURITY"] = "security";
    VendorCategory["LANDSCAPING"] = "landscaping";
    VendorCategory["INSURANCE"] = "insurance";
    VendorCategory["LEGAL"] = "legal";
    VendorCategory["ACCOUNTING"] = "accounting";
    VendorCategory["OTHER"] = "other";
})(VendorCategory || (exports.VendorCategory = VendorCategory = {}));
var VendorStatus;
(function (VendorStatus) {
    VendorStatus["ACTIVE"] = "active";
    VendorStatus["INACTIVE"] = "inactive";
    VendorStatus["BLACKLISTED"] = "blacklisted";
})(VendorStatus || (exports.VendorStatus = VendorStatus = {}));
class Vendor extends sequelize_1.Model {
}
exports.Vendor = Vendor;
Vendor.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    associationId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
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
    category: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(VendorCategory)),
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(VendorStatus)),
        allowNull: false,
        defaultValue: VendorStatus.ACTIVE,
    },
    contactPerson: {
        type: sequelize_1.DataTypes.STRING(200),
        allowNull: true,
        field: 'contact_person',
    },
    email: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    phone: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
    },
    address: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    registrationNumber: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'registration_number',
    },
    taxId: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'tax_id',
    },
    bankName: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'bank_name',
    },
    bankAccount: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'bank_account',
    },
    iban: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
    },
    serviceDescription: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
        field: 'service_description',
    },
    hourlyRate: {
        type: sequelize_1.DataTypes.DECIMAL(10, 2),
        allowNull: true,
        field: 'hourly_rate',
    },
    contractNumber: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'contract_number',
    },
    contractStartDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: true,
        field: 'contract_start_date',
    },
    contractEndDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: true,
        field: 'contract_end_date',
    },
    rating: {
        type: sequelize_1.DataTypes.DECIMAL(3, 2),
        allowNull: true,
    },
    totalJobs: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'total_jobs',
    },
    totalSpent: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'total_spent',
    },
    notes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'vendors',
    timestamps: true,
    underscored: true,
});
exports.default = Vendor;
//# sourceMappingURL=Vendor.js.map