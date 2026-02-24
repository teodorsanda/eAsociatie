import { Model, Optional } from 'sequelize';
import { UserRole } from './User';
interface UserAssociationAttributes {
    id: string;
    userId: string;
    associationId: string;
    managementCompanyId: string;
    role: UserRole;
    isPrimary: boolean;
    apartmentId?: string;
    ownershipPercentage?: number;
    tenantStartDate?: Date;
    tenantEndDate?: Date;
    ownerId?: string;
    canVote: boolean;
    canManageMeetings: boolean;
    canManageFinances: boolean;
    canManageUsers: boolean;
    isActive: boolean;
    joinedAt: Date;
    leftAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}
interface UserAssociationCreationAttributes extends Optional<UserAssociationAttributes, 'id' | 'isPrimary' | 'ownershipPercentage' | 'tenantStartDate' | 'tenantEndDate' | 'ownerId' | 'canVote' | 'canManageMeetings' | 'canManageFinances' | 'canManageUsers' | 'isActive' | 'joinedAt'> {
}
export declare class UserAssociation extends Model<UserAssociationAttributes, UserAssociationCreationAttributes> implements UserAssociationAttributes {
    id: string;
    userId: string;
    associationId: string;
    managementCompanyId: string;
    role: UserRole;
    isPrimary: boolean;
    apartmentId?: string;
    ownershipPercentage?: number;
    tenantStartDate?: Date;
    tenantEndDate?: Date;
    ownerId?: string;
    canVote: boolean;
    canManageMeetings: boolean;
    canManageFinances: boolean;
    canManageUsers: boolean;
    isActive: boolean;
    joinedAt: Date;
    leftAt?: Date;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}
export default UserAssociation;
//# sourceMappingURL=UserAssociation.d.ts.map