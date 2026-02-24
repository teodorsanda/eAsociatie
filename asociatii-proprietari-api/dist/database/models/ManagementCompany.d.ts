import { Model, Optional } from 'sequelize';
interface ManagementCompanyAttributes {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    registrationNumber: string;
    bankName: string;
    bankAccount: string;
    iban: string;
    logo?: string;
    isActive: boolean;
    mfaEnabled: boolean;
    mfaSecret?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface ManagementCompanyCreationAttributes extends Optional<ManagementCompanyAttributes, 'id' | 'logo' | 'isActive' | 'mfaEnabled'> {
}
export declare class ManagementCompany extends Model<ManagementCompanyAttributes, ManagementCompanyCreationAttributes> implements ManagementCompanyAttributes {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    registrationNumber: string;
    bankName: string;
    bankAccount: string;
    iban: string;
    logo?: string;
    isActive: boolean;
    mfaEnabled: boolean;
    mfaSecret?: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}
export default ManagementCompany;
//# sourceMappingURL=ManagementCompany.d.ts.map