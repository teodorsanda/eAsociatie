"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Document = exports.DocumentAccess = exports.DocumentType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var DocumentType;
(function (DocumentType) {
    DocumentType["FOUNDING_DOCUMENT"] = "founding_document";
    DocumentType["MEETING_MINUTES"] = "meeting_minutes";
    DocumentType["FINANCIAL_REPORT"] = "financial_report";
    DocumentType["CONTRACT"] = "contract";
    DocumentType["INSURANCE"] = "insurance";
    DocumentType["INVOICE"] = "invoice";
    DocumentType["RECEIPT"] = "receipt";
    DocumentType["TECHNICAL"] = "technical";
    DocumentType["CORRESPONDENCE"] = "correspondence";
    DocumentType["OTHER"] = "other";
})(DocumentType || (exports.DocumentType = DocumentType = {}));
var DocumentAccess;
(function (DocumentAccess) {
    DocumentAccess["ADMIN_ONLY"] = "admin_only";
    DocumentAccess["OWNERS_ONLY"] = "owners_only";
    DocumentAccess["ALL_RESIDENTS"] = "all_residents";
})(DocumentAccess || (exports.DocumentAccess = DocumentAccess = {}));
class Document extends sequelize_1.Model {
    get tagList() {
        try {
            return JSON.parse(this.tags);
        }
        catch {
            return [];
        }
    }
    get fileExtension() {
        const parts = this.fileName.split('.');
        return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
    }
}
exports.Document = Document;
Document.init({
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
    uploadedById: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'uploaded_by_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    name: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(DocumentType)),
        allowNull: false,
    },
    folderId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'folder_id',
    },
    access: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(DocumentAccess)),
        allowNull: false,
        defaultValue: DocumentAccess.OWNERS_ONLY,
    },
    fileName: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
        field: 'file_name',
    },
    fileSize: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        field: 'file_size',
    },
    mimeType: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        field: 'mime_type',
    },
    fileUrl: {
        type: sequelize_1.DataTypes.STRING(1000),
        allowNull: false,
        field: 'file_url',
    },
    thumbnailUrl: {
        type: sequelize_1.DataTypes.STRING(1000),
        allowNull: true,
        field: 'thumbnail_url',
    },
    version: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    previousVersionId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'previous_version_id',
    },
    isArchived: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_archived',
    },
    archivedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'archived_at',
    },
    archivedById: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'archived_by_id',
    },
    expiresAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'expires_at',
    },
    tags: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'documents',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            fields: ['association_id', 'type'],
        },
    ],
});
exports.default = Document;
//# sourceMappingURL=Document.js.map