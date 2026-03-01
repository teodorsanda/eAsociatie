import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';
import bcrypt from 'bcryptjs';

export enum UserRole {
  PROPERTY_ADMIN = 'property_admin',       // Administrator de imobil / Firma de administrare
  ASSOCIATION_ADMIN = 'association_admin', // Administrator de asociatie
  OWNER = 'owner',                         // Proprietar
  TENANT = 'tenant',                       // Chirias
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
}

interface UserAttributes {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  cnp?: string; // Romanian personal identification number
  idCardNumber?: string;
  idCardIssueDate?: Date;
  idCardIssuer?: string;
  address?: string;
  avatar?: string;
  emailVerified: boolean;
  mfaEnabled: boolean;
  mfaSecret?: string;
  lastLoginAt?: Date;
  failedLoginAttempts: number;
  lockedUntil?: Date;
  preferredLanguage: string;
  marketingConsent: boolean;
  gdprConsent: boolean;
  gdprConsentDate?: Date;
  // Password reset fields
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'avatar' | 'emailVerified' | 'mfaEnabled' | 'mfaSecret' | 'lastLoginAt' | 'failedLoginAttempts' | 'preferredLanguage' | 'marketingConsent' | 'gdprConsent' | 'passwordResetToken' | 'passwordResetExpires'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public email!: string;
  public password!: string;
  public firstName!: string;
  public lastName!: string;
  public phone!: string;
  public role!: UserRole;
  public status!: UserStatus;
  public cnp?: string;
  public idCardNumber?: string;
  public idCardIssueDate?: Date;
  public idCardIssuer?: string;
  public address?: string;
  public avatar?: string;
  public emailVerified!: boolean;
  public mfaEnabled!: boolean;
  public mfaSecret?: string;
  public lastLoginAt?: Date;
  public failedLoginAttempts!: number;
  public lockedUntil?: Date;
  public preferredLanguage!: string;
  public marketingConsent!: boolean;
  public gdprConsent!: boolean;
  public gdprConsentDate?: Date;
  // Password reset fields
  public passwordResetToken?: string;
  public passwordResetExpires?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }

  public get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  public static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'first_name',
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'last_name',
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      allowNull: false,
      defaultValue: UserRole.OWNER,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(UserStatus)),
      allowNull: false,
      defaultValue: UserStatus.PENDING,
    },
    cnp: {
      type: DataTypes.STRING(13),
      allowNull: true,
    },
    idCardNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'id_card_number',
    },
    idCardIssueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'id_card_issue_date',
    },
    idCardIssuer: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'id_card_issuer',
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    avatar: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'email_verified',
    },
    mfaEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'mfa_enabled',
    },
    mfaSecret: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'mfa_secret',
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_login_at',
    },
    failedLoginAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'failed_login_attempts',
    },
    lockedUntil: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'locked_until',
    },
    preferredLanguage: {
      type: DataTypes.STRING(10),
      defaultValue: 'ro',
      field: 'preferred_language',
    },
    marketingConsent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'marketing_consent',
    },
    gdprConsent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'gdpr_consent',
    },
    gdprConsentDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'gdpr_consent_date',
    },
    // Password reset fields
    passwordResetToken: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'password_reset_token',
    },
    passwordResetExpires: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'password_reset_expires',
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (user: User) => {
        if (user.password) {
          user.password = await User.hashPassword(user.password);
        }
      },
      beforeUpdate: async (user: User) => {
        if (user.changed('password') && user.password) {
          user.password = await User.hashPassword(user.password);
        }
      },
    },
  }
);

export default User;
