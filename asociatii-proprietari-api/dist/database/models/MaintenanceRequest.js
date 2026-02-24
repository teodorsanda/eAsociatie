"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaintenanceRequest = exports.MaintenanceStatus = exports.MaintenancePriority = exports.MaintenanceCategory = exports.MaintenanceRequestType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var MaintenanceRequestType;
(function (MaintenanceRequestType) {
    MaintenanceRequestType["PRIVATE"] = "private";
    MaintenanceRequestType["COMMON"] = "common";
    MaintenanceRequestType["URGENT"] = "urgent";
})(MaintenanceRequestType || (exports.MaintenanceRequestType = MaintenanceRequestType = {}));
var MaintenanceCategory;
(function (MaintenanceCategory) {
    MaintenanceCategory["PLUMBING"] = "plumbing";
    MaintenanceCategory["ELECTRICAL"] = "electrical";
    MaintenanceCategory["HEATING"] = "heating";
    MaintenanceCategory["STRUCTURAL"] = "structural";
    MaintenanceCategory["ELEVATOR"] = "elevator";
    MaintenanceCategory["DOORWAY"] = "doorway";
    MaintenanceCategory["INTERCOM"] = "intercom";
    MaintenanceCategory["WINDOW"] = "window";
    MaintenanceCategory["ROOF"] = "roof";
    MaintenanceCategory["FACADE"] = "facade";
    MaintenanceCategory["GARDEN"] = "garden";
    MaintenanceCategory["CLEANING"] = "cleaning";
    MaintenanceCategory["SECURITY"] = "security";
    MaintenanceCategory["OTHER"] = "other";
})(MaintenanceCategory || (exports.MaintenanceCategory = MaintenanceCategory = {}));
var MaintenancePriority;
(function (MaintenancePriority) {
    MaintenancePriority["LOW"] = "low";
    MaintenancePriority["MEDIUM"] = "medium";
    MaintenancePriority["HIGH"] = "high";
    MaintenancePriority["URGENT"] = "urgent";
})(MaintenancePriority || (exports.MaintenancePriority = MaintenancePriority = {}));
var MaintenanceStatus;
(function (MaintenanceStatus) {
    MaintenanceStatus["SUBMITTED"] = "submitted";
    MaintenanceStatus["UNDER_REVIEW"] = "under_review";
    MaintenanceStatus["ASSIGNED"] = "assigned";
    MaintenanceStatus["IN_PROGRESS"] = "in_progress";
    MaintenanceStatus["PENDING_RESIDENT"] = "pending_resident";
    MaintenanceStatus["RESOLVED"] = "resolved";
    MaintenanceStatus["CANCELLED"] = "cancelled";
    MaintenanceStatus["REJECTED"] = "rejected";
})(MaintenanceStatus || (exports.MaintenanceStatus = MaintenanceStatus = {}));
class MaintenanceRequest extends sequelize_1.Model {
    get attachmentList() {
        try {
            return JSON.parse(this.attachments);
        }
        catch {
            return [];
        }
    }
    get isResolved() {
        return this.status === MaintenanceStatus.RESOLVED;
    }
    get isUrgent() {
        return this.priority === MaintenancePriority.URGENT || this.type === MaintenanceRequestType.URGENT;
    }
}
exports.MaintenanceRequest = MaintenanceRequest;
MaintenanceRequest.init({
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
    submittedById: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'submitted_by_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    assignedToId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'assigned_to_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    vendorId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'vendor_id',
    },
    requestNumber: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
        unique: true,
        field: 'request_number',
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MaintenanceRequestType)),
        allowNull: false,
    },
    category: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MaintenanceCategory)),
        allowNull: false,
    },
    priority: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MaintenancePriority)),
        allowNull: false,
        defaultValue: MaintenancePriority.MEDIUM,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MaintenanceStatus)),
        allowNull: false,
        defaultValue: MaintenanceStatus.SUBMITTED,
    },
    title: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    location: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    attachments: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
    },
    assignedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'assigned_at',
    },
    startedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'started_at',
    },
    completedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'completed_at',
    },
    residentConfirmedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'resident_confirmed_at',
    },
    estimatedCost: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: true,
        field: 'estimated_cost',
    },
    actualCost: {
        type: sequelize_1.DataTypes.DECIMAL(15, 2),
        allowNull: true,
        field: 'actual_cost',
    },
    resolution: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    resolutionNotes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
        field: 'resolution_notes',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'maintenance_requests',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            fields: ['association_id', 'status'],
        },
        {
            fields: ['request_number'],
            unique: true,
        },
    ],
});
exports.default = MaintenanceRequest;
//# sourceMappingURL=MaintenanceRequest.js.map