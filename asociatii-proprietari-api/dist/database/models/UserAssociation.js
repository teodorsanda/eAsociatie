"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserAssociation = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
const User_1 = require("./User");
class UserAssociation extends sequelize_1.Model {
}
exports.UserAssociation = UserAssociation;
UserAssociation.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: {
            model: 'users',
            key: 'id',
        },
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
    managementCompanyId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'management_company_id',
        references: {
            model: 'management_companies',
            key: 'id',
        },
    },
    role: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(User_1.UserRole)),
        allowNull: false,
    },
    isPrimary: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_primary',
    },
    apartmentId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'apartment_id',
        references: {
            model: 'apartments',
            key: 'id',
        },
    },
    ownershipPercentage: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: true,
        field: 'ownership_percentage',
    },
    tenantStartDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: true,
        field: 'tenant_start_date',
    },
    tenantEndDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: true,
        field: 'tenant_end_date',
    },
    ownerId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'owner_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    canVote: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'can_vote',
    },
    canManageMeetings: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'can_manage_meetings',
    },
    canManageFinances: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'can_manage_finances',
    },
    canManageUsers: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'can_manage_users',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
    },
    joinedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
        field: 'joined_at',
    },
    leftAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'left_at',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'user_associations',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            unique: true,
            fields: ['user_id', 'association_id'],
        },
    ],
});
exports.default = UserAssociation;
//# sourceMappingURL=UserAssociation.js.map