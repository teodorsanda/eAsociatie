"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Message = exports.MessageStatus = exports.MessageType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var MessageType;
(function (MessageType) {
    MessageType["DIRECT"] = "direct";
    MessageType["BROADCAST"] = "broadcast";
    MessageType["SYSTEM"] = "system";
})(MessageType || (exports.MessageType = MessageType = {}));
var MessageStatus;
(function (MessageStatus) {
    MessageStatus["UNREAD"] = "unread";
    MessageStatus["READ"] = "read";
    MessageStatus["ARCHIVED"] = "archived";
    MessageStatus["DELETED"] = "deleted";
})(MessageStatus || (exports.MessageStatus = MessageStatus = {}));
class Message extends sequelize_1.Model {
    get attachmentList() {
        try {
            return JSON.parse(this.attachments);
        }
        catch {
            return [];
        }
    }
    get isUnread() {
        return this.status === MessageStatus.UNREAD;
    }
}
exports.Message = Message;
Message.init({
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
    senderId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'sender_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    recipientId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'recipient_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MessageType)),
        allowNull: false,
        defaultValue: MessageType.DIRECT,
    },
    subject: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    content: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MessageStatus)),
        allowNull: false,
        defaultValue: MessageStatus.UNREAD,
    },
    parentId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'parent_id',
        references: {
            model: 'messages',
            key: 'id',
        },
    },
    threadId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: true,
        field: 'thread_id',
    },
    attachments: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
    },
    readAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'read_at',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'messages',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            fields: ['recipient_id', 'status'],
        },
    ],
});
exports.default = Message;
//# sourceMappingURL=Message.js.map