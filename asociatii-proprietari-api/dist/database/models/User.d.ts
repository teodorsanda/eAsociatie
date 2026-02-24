import { Model, Optional } from 'sequelize';
export declare enum UserRole {
    PROPERTY_ADMIN = "property_admin",// Administrator de imobil / Firma de administrare
    ASSOCIATION_ADMIN = "association_admin",// Administrator de asociatie
    OWNER = "owner",// Proprietar
    TENANT = "tenant"
}
export declare enum UserStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    PENDING = "pending",
    SUSPENDED = "suspended"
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
    cnp?: string;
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
    createdAt?: Date;
    updatedAt?: Date;
}
interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'avatar' | 'emailVerified' | 'mfaEnabled' | 'mfaSecret' | 'lastLoginAt' | 'failedLoginAttempts' | 'preferredLanguage' | 'marketingConsent' | 'gdprConsent'> {
}
export declare class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    id: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: UserStatus;
    cnp?: string;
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
    readonly createdAt: Date;
    readonly updatedAt: Date;
    validatePassword(password: string): Promise<boolean>;
    get fullName(): string;
    static hashPassword(password: string): Promise<string>;
}
export default User;
//# sourceMappingURL=User.d.ts.map