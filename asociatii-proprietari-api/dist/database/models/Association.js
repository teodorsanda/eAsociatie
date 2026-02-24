"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Association = exports.AccountingType = exports.AssociationType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var AssociationType;
(function (AssociationType) {
    AssociationType["OWNERS_ASSOCIATION"] = "owners_association";
    AssociationType["TENANTS_ASSOCIATION"] = "tenants_association";
})(AssociationType || (exports.AssociationType = AssociationType = {}));
var AccountingType;
(function (AccountingType) {
    AccountingType["SIMPLE_ENTRY"] = "simple_entry";
    AccountingType["DOUBLE_ENTRY"] = "double_entry";
})(AccountingType || (exports.AccountingType = AccountingType = {}));
class Association extends sequelize_1.Model {
    get fullAddress() {
        return `${this.address}, ${this.buildingNumber}, ${this.city}, ${this.county}, ${this.postalCode}`;
    }
}
exports.Association = Association;
Association.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    managementCompanyId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'management_company_id',
        references: {
            model: 'management_companies',
            key: 'id',
        },
    },
    name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(AssociationType)),
        allowNull: false,
        defaultValue: AssociationType.OWNERS_ASSOCIATION,
    },
    registrationNumber: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: false,
        field: 'registration_number',
    },
    address: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    city: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
    },
    county: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
    },
    postalCode: {
        type: sequelize_1.DataTypes.STRING(10),
        allowNull: false,
        field: 'postal_code',
    },
    buildingNumber: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
        field: 'building_number',
    },
    staircases: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    totalApartments: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'total_apartments',
    },
    totalRegisteredResidents: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'total_registered_residents',
    },
    buildYear: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        field: 'build_year',
    },
    constructionType: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: true,
        field: 'construction_type',
    },
    heatingType: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: true,
        field: 'heating_type',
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
    presidentName: {
        type: sequelize_1.DataTypes.STRING(200),
        allowNull: false,
        field: 'president_name',
    },
    presidentPhone: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
        field: 'president_phone',
    },
    presidentEmail: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
        field: 'president_email',
    },
    administratorName: {
        type: sequelize_1.DataTypes.STRING(200),
        allowNull: false,
        field: 'administrator_name',
    },
    administratorPhone: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
        field: 'administrator_phone',
    },
    administratorEmail: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
        field: 'administrator_email',
    },
    accountingType: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(AccountingType)),
        allowNull: false,
        defaultValue: AccountingType.SIMPLE_ENTRY,
        field: 'accounting_type',
    },
    penaltyGracePeriodDays: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 30,
        field: 'penalty_grace_period_days',
    },
    penaltyDailyRate: {
        type: sequelize_1.DataTypes.DECIMAL(5, 4),
        allowNull: false,
        defaultValue: 0.002,
        field: 'penalty_daily_rate',
    },
    currency: {
        type: sequelize_1.DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'RON',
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
}, {
    sequelize: config_1.sequelize,
    tableName: 'associations',
    timestamps: true,
    underscored: true,
});
exports.default = Association;
//# sourceMappingURL=Association.js.map