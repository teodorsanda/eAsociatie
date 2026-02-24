import { Model, Optional } from 'sequelize';
export declare enum MaintenanceRequestType {
    PRIVATE = "private",// Spatiu privat
    COMMON = "common",// Spatiu comun
    URGENT = "urgent"
}
export declare enum MaintenanceCategory {
    PLUMBING = "plumbing",// Instalatii sanitare
    ELECTRICAL = "electrical",// Instalatii electrice
    HEATING = "heating",// Incalzire
    STRUCTURAL = "structural",// Structura cladire
    ELEVATOR = "elevator",// Lift
    DOORWAY = "doorway",// Usa de intrare
    INTERCOM = "intercom",// Interfon
    WINDOW = "window",// Geamuri
    ROOF = "roof",// Acoperis
    FACADE = "facade",// Fatada
    GARDEN = "garden",// Spatiu verde
    CLEANING = "cleaning",// Curatenie
    SECURITY = "security",// Securitate
    OTHER = "other"
}
export declare enum MaintenancePriority {
    LOW = "low",// Scăzută
    MEDIUM = "medium",// Medie
    HIGH = "high",// Ridicată
    URGENT = "urgent"
}
export declare enum MaintenanceStatus {
    SUBMITTED = "submitted",// Depus
    UNDER_REVIEW = "under_review",// In analiza
    ASSIGNED = "assigned",// Atribuit furnizorului
    IN_PROGRESS = "in_progress",// In lucru
    PENDING_RESIDENT = "pending_resident",// Asteapta confirmare rezident
    RESOLVED = "resolved",// Rezolvat
    CANCELLED = "cancelled",// Anulat
    REJECTED = "rejected"
}
interface MaintenanceRequestAttributes {
    id: string;
    associationId: string;
    apartmentId: string;
    submittedById: string;
    assignedToId?: string;
    vendorId?: string;
    requestNumber: string;
    type: MaintenanceRequestType;
    category: MaintenanceCategory;
    priority: MaintenancePriority;
    status: MaintenanceStatus;
    title: string;
    description: string;
    location: string;
    attachments: string;
    assignedAt?: Date;
    startedAt?: Date;
    completedAt?: Date;
    residentConfirmedAt?: Date;
    estimatedCost?: number;
    actualCost?: number;
    resolution?: string;
    resolutionNotes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface MaintenanceRequestCreationAttributes extends Optional<MaintenanceRequestAttributes, 'id' | 'assignedToId' | 'vendorId' | 'attachments' | 'assignedAt' | 'startedAt' | 'completedAt' | 'residentConfirmedAt' | 'estimatedCost' | 'actualCost' | 'resolution' | 'resolutionNotes'> {
}
export declare class MaintenanceRequest extends Model<MaintenanceRequestAttributes, MaintenanceRequestCreationAttributes> implements MaintenanceRequestAttributes {
    id: string;
    associationId: string;
    apartmentId: string;
    submittedById: string;
    assignedToId?: string;
    vendorId?: string;
    requestNumber: string;
    type: MaintenanceRequestType;
    category: MaintenanceCategory;
    priority: MaintenancePriority;
    status: MaintenanceStatus;
    title: string;
    description: string;
    location: string;
    attachments: string;
    assignedAt?: Date;
    startedAt?: Date;
    completedAt?: Date;
    residentConfirmedAt?: Date;
    estimatedCost?: number;
    actualCost?: number;
    resolution?: string;
    resolutionNotes?: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get attachmentList(): string[];
    get isResolved(): boolean;
    get isUrgent(): boolean;
}
export default MaintenanceRequest;
//# sourceMappingURL=MaintenanceRequest.d.ts.map