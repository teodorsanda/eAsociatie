"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManagementCompany = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
class ManagementCompany extends sequelize_1.Model {
}
exports.ManagementCompany = ManagementCompany;
ManagementCompany.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    email: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    phone: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
    },
    address: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    registrationNumber: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: false,
        field: 'registration_number',
    },
    bankName: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
        field: 'bank_name',
    },
    bankAccount: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
        field: 'bank_account',
    },
    iban: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: false,
    },
    logo: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
    },
    mfaEnabled: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'mfa_enabled',
    },
    mfaSecret: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'mfa_secret',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'management_companies',
    timestamps: true,
    underscored: true,
});
exports.default = ManagementCompany;
//# sourceMappingURL=ManagementCompany.js.map