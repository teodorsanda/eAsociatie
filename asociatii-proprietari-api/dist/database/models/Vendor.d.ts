import { Model, Optional } from 'sequelize';
export declare enum VendorCategory {
    PLUMBING = "plumbing",
    ELECTRICAL = "electrical",
    HEATING = "heating",
    ELEVATOR = "elevator",
    CLEANING = "cleaning",
    SECURITY = "security",
    LANDSCAPING = "landscaping",
    INSURANCE = "insurance",
    LEGAL = "legal",
    ACCOUNTING = "accounting",
    OTHER = "other"
}
export declare enum VendorStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    BLACKLISTED = "blacklisted"
}
interface VendorAttributes {
    id: string;
    associationId?: string;
    name: string;
    category: VendorCategory;
    status: VendorStatus;
    contactPerson?: string;
    email: string;
    phone: string;
    address?: string;
    registrationNumber?: string;
    taxId?: string;
    bankName?: string;
    bankAccount?: string;
    iban?: string;
    serviceDescription?: string;
    hourlyRate?: number;
    contractNumber?: string;
    contractStartDate?: Date;
    contractEndDate?: Date;
    rating?: number;
    totalJobs: number;
    totalSpent: number;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface VendorCreationAttributes extends Optional<VendorAttributes, 'id' | 'associationId' | 'contactPerson' | 'address' | 'registrationNumber' | 'taxId' | 'bankName' | 'bankAccount' | 'iban' | 'serviceDescription' | 'hourlyRate' | 'contractNumber' | 'contractStartDate' | 'contractEndDate' | 'rating' | 'totalJobs' | 'totalSpent' | 'notes'> {
}
export declare class Vendor extends Model<VendorAttributes, VendorCreationAttributes> implements VendorAttributes {
    id: string;
    associationId?: string;
    name: string;
    category: VendorCategory;
    status: VendorStatus;
    contactPerson?: string;
    email: string;
    phone: string;
    address?: string;
    registrationNumber?: string;
    taxId?: string;
    bankName?: string;
    bankAccount?: string;
    iban?: string;
    serviceDescription?: string;
    hourlyRate?: number;
    contractNumber?: string;
    contractStartDate?: Date;
    contractEndDate?: Date;
    rating?: number;
    totalJobs: number;
    totalSpent: number;
    notes?: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}
export default Vendor;
//# sourceMappingURL=Vendor.d.ts.map