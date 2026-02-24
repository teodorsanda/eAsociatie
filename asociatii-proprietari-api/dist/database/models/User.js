"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = exports.UserStatus = exports.UserRole = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
var UserRole;
(function (UserRole) {
    UserRole["PROPERTY_ADMIN"] = "property_admin";
    UserRole["ASSOCIATION_ADMIN"] = "association_admin";
    UserRole["OWNER"] = "owner";
    UserRole["TENANT"] = "tenant";
})(UserRole || (exports.UserRole = UserRole = {}));
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "active";
    UserStatus["INACTIVE"] = "inactive";
    UserStatus["PENDING"] = "pending";
    UserStatus["SUSPENDED"] = "suspended";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
class User extends sequelize_1.Model {
    async validatePassword(password) {
        return bcryptjs_1.default.compare(password, this.password);
    }
    get fullName() {
        return `${this.firstName} ${this.lastName}`;
    }
    static async hashPassword(password) {
        return bcryptjs_1.default.hash(password, 12);
    }
}
exports.User = User;
User.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    email: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    password: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    firstName: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        field: 'first_name',
    },
    lastName: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        field: 'last_name',
    },
    phone: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
    },
    role: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(UserRole)),
        allowNull: false,
        defaultValue: UserRole.OWNER,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(UserStatus)),
        allowNull: false,
        defaultValue: UserStatus.PENDING,
    },
    cnp: {
        type: sequelize_1.DataTypes.STRING(13),
        allowNull: true,
    },
    idCardNumber: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: true,
        field: 'id_card_number',
    },
    idCardIssueDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: true,
        field: 'id_card_issue_date',
    },
    idCardIssuer: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'id_card_issuer',
    },
    address: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    avatar: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    emailVerified: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'email_verified',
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
    lastLoginAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'last_login_at',
    },
    failedLoginAttempts: {
        type: sequelize_1.DataTypes.INTEGER,
        defaultValue: 0,
        field: 'failed_login_attempts',
    },
    lockedUntil: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'locked_until',
    },
    preferredLanguage: {
        type: sequelize_1.DataTypes.STRING(10),
        defaultValue: 'ro',
        field: 'preferred_language',
    },
    marketingConsent: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'marketing_consent',
    },
    gdprConsent: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'gdpr_consent',
    },
    gdprConsentDate: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'gdpr_consent_date',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
        beforeCreate: async (user) => {
            if (user.password) {
                user.password = await User.hashPassword(user.password);
            }
        },
        beforeUpdate: async (user) => {
            if (user.changed('password') && user.password) {
                user.password = await User.hashPassword(user.password);
            }
        },
    },
});
exports.default = User;
//# sourceMappingURL=User.js.map