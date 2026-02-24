"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Announcement = exports.AnnouncementPriority = exports.AnnouncementTarget = exports.AnnouncementType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var AnnouncementType;
(function (AnnouncementType) {
    AnnouncementType["GENERAL"] = "general";
    AnnouncementType["URGENT"] = "urgent";
    AnnouncementType["MEETING"] = "meeting";
    AnnouncementType["PAYMENT"] = "payment";
    AnnouncementType["MAINTENANCE"] = "maintenance";
    AnnouncementType["SAFETY"] = "safety";
})(AnnouncementType || (exports.AnnouncementType = AnnouncementType = {}));
var AnnouncementTarget;
(function (AnnouncementTarget) {
    AnnouncementTarget["ALL"] = "all";
    AnnouncementTarget["OWNERS_ONLY"] = "owners";
    AnnouncementTarget["TENANTS_ONLY"] = "tenants";
})(AnnouncementTarget || (exports.AnnouncementTarget = AnnouncementTarget = {}));
var AnnouncementPriority;
(function (AnnouncementPriority) {
    AnnouncementPriority["LOW"] = "low";
    AnnouncementPriority["NORMAL"] = "normal";
    AnnouncementPriority["HIGH"] = "high";
})(AnnouncementPriority || (exports.AnnouncementPriority = AnnouncementPriority = {}));
class Announcement extends sequelize_1.Model {
    get attachmentList() {
        try {
            return JSON.parse(this.attachments);
        }
        catch {
            return [];
        }
    }
    get isExpired() {
        return this.expiresAt ? new Date() > this.expiresAt : false;
    }
}
exports.Announcement = Announcement;
Announcement.init({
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
    createdById: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'created_by_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    title: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    content: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(AnnouncementType)),
        allowNull: false,
        defaultValue: AnnouncementType.GENERAL,
    },
    target: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(AnnouncementTarget)),
        allowNull: false,
        defaultValue: AnnouncementTarget.ALL,
    },
    priority: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(AnnouncementPriority)),
        allowNull: false,
        defaultValue: AnnouncementPriority.NORMAL,
    },
    attachments: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
    },
    isPublished: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_published',
    },
    publishedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'published_at',
    },
    expiresAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'expires_at',
    },
    isPinned: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_pinned',
    },
    showOnDashboard: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'show_on_dashboard',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'announcements',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            fields: ['association_id', 'is_published'],
        },
    ],
});
exports.default = Announcement;
//# sourceMappingURL=Announcement.js.map