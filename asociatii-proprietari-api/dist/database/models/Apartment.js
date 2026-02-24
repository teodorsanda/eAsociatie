"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Apartment = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
class Apartment extends sequelize_1.Model {
    get displayName() {
        return `Apartament ${this.apartmentNumber}, Scara ${this.staircase}`;
    }
    get fullIdentifier() {
        return `${this.staircase}-${this.apartmentNumber}`;
    }
}
exports.Apartment = Apartment;
Apartment.init({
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
    apartmentNumber: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
        field: 'apartment_number',
    },
    staircase: {
        type: sequelize_1.DataTypes.STRING(10),
        allowNull: false,
        defaultValue: 'A',
    },
    floor: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    surfaceArea: {
        type: sequelize_1.DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: 'surface_area',
    },
    sharePercentage: {
        type: sequelize_1.DataTypes.DECIMAL(8, 4),
        allowNull: false,
        field: 'share_percentage',
    },
    numberOfOccupants: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: 'number_of_occupants',
    },
    waterMeterId: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'water_meter_id',
    },
    heatingMeterId: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'heating_meter_id',
    },
    gasMeterId: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'gas_meter_id',
    },
    electricityMeterId: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'electricity_meter_id',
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
    tenantId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'tenant_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    intercomCode: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: true,
        field: 'intercom_code',
    },
    mailboxNumber: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: true,
        field: 'mailbox_number',
    },
    floorLevel: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        field: 'floor_level',
    },
    totalRooms: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 2,
        field: 'total_rooms',
    },
    hasBalcony: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_balcony',
    },
    hasParkingSpace: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_parking_space',
    },
    parkingSpaceNumber: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: true,
        field: 'parking_space_number',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
    },
    notes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'apartments',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            fields: ['association_id', 'staircase', 'apartment_number'],
            unique: true,
        },
    ],
});
exports.default = Apartment;
//# sourceMappingURL=Apartment.js.map