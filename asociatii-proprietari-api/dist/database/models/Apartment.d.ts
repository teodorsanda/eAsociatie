import { Model, Optional } from 'sequelize';
interface ApartmentAttributes {
    id: string;
    associationId: string;
    apartmentNumber: string;
    staircase: string;
    floor: number;
    surfaceArea: number;
    sharePercentage: number;
    numberOfOccupants: number;
    waterMeterId?: string;
    heatingMeterId?: string;
    gasMeterId?: string;
    electricityMeterId?: string;
    ownerId?: string;
    tenantId?: string;
    intercomCode?: string;
    mailboxNumber?: string;
    floorLevel?: number;
    totalRooms: number;
    hasBalcony: boolean;
    hasParkingSpace: boolean;
    parkingSpaceNumber?: string;
    isActive: boolean;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface ApartmentCreationAttributes extends Optional<ApartmentAttributes, 'id' | 'waterMeterId' | 'heatingMeterId' | 'gasMeterId' | 'electricityMeterId' | 'ownerId' | 'tenantId' | 'intercomCode' | 'mailboxNumber' | 'floorLevel' | 'hasBalcony' | 'hasParkingSpace' | 'parkingSpaceNumber' | 'isActive' | 'notes'> {
}
export declare class Apartment extends Model<ApartmentAttributes, ApartmentCreationAttributes> implements ApartmentAttributes {
    id: string;
    associationId: string;
    apartmentNumber: string;
    staircase: string;
    floor: number;
    surfaceArea: number;
    sharePercentage: number;
    numberOfOccupants: number;
    waterMeterId?: string;
    heatingMeterId?: string;
    gasMeterId?: string;
    electricityMeterId?: string;
    ownerId?: string;
    tenantId?: string;
    intercomCode?: string;
    mailboxNumber?: string;
    floorLevel?: number;
    totalRooms: number;
    hasBalcony: boolean;
    hasParkingSpace: boolean;
    parkingSpaceNumber?: string;
    isActive: boolean;
    notes?: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get displayName(): string;
    get fullIdentifier(): string;
}
export default Apartment;
//# sourceMappingURL=Apartment.d.ts.map