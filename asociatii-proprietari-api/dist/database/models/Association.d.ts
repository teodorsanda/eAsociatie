import { Model, Optional } from 'sequelize';
export declare enum AssociationType {
    OWNERS_ASSOCIATION = "owners_association",// Asociatie de Proprietari
    TENANTS_ASSOCIATION = "tenants_association"
}
export declare enum AccountingType {
    SIMPLE_ENTRY = "simple_entry",// Contabilitate in partida simpla
    DOUBLE_ENTRY = "double_entry"
}
interface AssociationAttributes {
    id: string;
    managementCompanyId: string;
    name: string;
    type: AssociationType;
    registrationNumber: string;
    address: string;
    city: string;
    county: string;
    postalCode: string;
    buildingNumber: string;
    staircases: number;
    totalApartments: number;
    totalRegisteredResidents: number;
    buildYear?: number;
    constructionType?: string;
    heatingType?: string;
    bankName: string;
    bankAccount: string;
    iban: string;
    presidentName: string;
    presidentPhone: string;
    presidentEmail: string;
    administratorName: string;
    administratorPhone: string;
    administratorEmail: string;
    accountingType: AccountingType;
    penaltyGracePeriodDays: number;
    penaltyDailyRate: number;
    currency: string;
    logo?: string;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
interface AssociationCreationAttributes extends Optional<AssociationAttributes, 'id' | 'logo' | 'isActive' | 'totalApartments' | 'totalRegisteredResidents' | 'buildYear' | 'constructionType' | 'heatingType' | 'penaltyGracePeriodDays' | 'penaltyDailyRate'> {
}
export declare class Association extends Model<AssociationAttributes, AssociationCreationAttributes> implements AssociationAttributes {
    id: string;
    managementCompanyId: string;
    name: string;
    type: AssociationType;
    registrationNumber: string;
    address: string;
    city: string;
    county: string;
    postalCode: string;
    buildingNumber: string;
    staircases: number;
    totalApartments: number;
    totalRegisteredResidents: number;
    buildYear?: number;
    constructionType?: string;
    heatingType?: string;
    bankName: string;
    bankAccount: string;
    iban: string;
    presidentName: string;
    presidentPhone: string;
    presidentEmail: string;
    administratorName: string;
    administratorPhone: string;
    administratorEmail: string;
    accountingType: AccountingType;
    penaltyGracePeriodDays: number;
    penaltyDailyRate: number;
    currency: string;
    logo?: string;
    isActive: boolean;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get fullAddress(): string;
}
export default Association;
//# sourceMappingURL=Association.d.ts.map