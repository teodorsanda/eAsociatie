import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';
import { UserRole } from './User';

interface UserAssociationAttributes {
  id: string;
  userId: string;
  associationId: string;
  managementCompanyId: string;
  
  role: UserRole;
  isPrimary: boolean;
  
  // Ownership info
  apartmentId?: string;
  ownershipPercentage?: number;
  
  // Tenant info (if user is a tenant)
  tenantStartDate?: Date;
  tenantEndDate?: Date;
  ownerId?: string;
  
  // Access
  canVote: boolean;
  canManageMeetings: boolean;
  canManageFinances: boolean;
  canManageUsers: boolean;
  
  // Status
  isActive: boolean;
  joinedAt: Date;
  leftAt?: Date;
  
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserAssociationCreationAttributes extends Optional<UserAssociationAttributes, 'id' | 'isPrimary' | 'ownershipPercentage' | 'tenantStartDate' | 'tenantEndDate' | 'ownerId' | 'canVote' | 'canManageMeetings' | 'canManageFinances' | 'canManageUsers' | 'isActive' | 'joinedAt'> {}

export class UserAssociation extends Model<UserAssociationAttributes, UserAssociationCreationAttributes> implements UserAssociationAttributes {
  public id!: string;
  public userId!: string;
  public associationId!: string;
  public managementCompanyId!: string;
  public role!: UserRole;
  public isPrimary!: boolean;
  public apartmentId?: string;
  public ownershipPercentage?: number;
  public tenantStartDate?: Date;
  public tenantEndDate?: Date;
  public ownerId?: string;
  public canVote!: boolean;
  public canManageMeetings!: boolean;
  public canManageFinances!: boolean;
  public canManageUsers!: boolean;
  public isActive!: boolean;
  public joinedAt!: Date;
  public leftAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserAssociation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    associationId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'association_id',
      references: {
        model: 'associations',
        key: 'id',
      },
    },
    managementCompanyId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'management_company_id',
      references: {
        model: 'management_companies',
        key: 'id',
      },
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      allowNull: false,
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_primary',
    },
    apartmentId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'apartment_id',
      references: {
        model: 'apartments',
        key: 'id',
      },
    },
    ownershipPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'ownership_percentage',
    },
    tenantStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'tenant_start_date',
    },
    tenantEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'tenant_end_date',
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'owner_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    canVote: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'can_vote',
    },
    canManageMeetings: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'can_manage_meetings',
    },
    canManageFinances: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'can_manage_finances',
    },
    canManageUsers: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'can_manage_users',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
    joinedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'joined_at',
    },
    leftAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'left_at',
    },
  },
  {
    sequelize,
    tableName: 'user_associations',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'association_id'],
      },
    ],
  }
);

export default UserAssociation;
