import { Model, Optional } from 'sequelize';
export declare enum AnnouncementType {
    GENERAL = "general",// General
    URGENT = "urgent",// Urgent
    MEETING = "meeting",// Sedinta
    PAYMENT = "payment",// Plata
    MAINTENANCE = "maintenance",// Intretinere
    SAFETY = "safety"
}
export declare enum AnnouncementTarget {
    ALL = "all",// Toti rezidentii
    OWNERS_ONLY = "owners",// Doar proprietarii
    TENANTS_ONLY = "tenants"
}
export declare enum AnnouncementPriority {
    LOW = "low",
    NORMAL = "normal",
    HIGH = "high"
}
interface AnnouncementAttributes {
    id: string;
    associationId: string;
    createdById: string;
    title: string;
    content: string;
    type: AnnouncementType;
    target: AnnouncementTarget;
    priority: AnnouncementPriority;
    attachments: string;
    isPublished: boolean;
    publishedAt?: Date;
    expiresAt?: Date;
    isPinned: boolean;
    showOnDashboard: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
interface AnnouncementCreationAttributes extends Optional<AnnouncementAttributes, 'id' | 'attachments' | 'isPublished' | 'publishedAt' | 'expiresAt' | 'isPinned' | 'showOnDashboard'> {
}
export declare class Announcement extends Model<AnnouncementAttributes, AnnouncementCreationAttributes> implements AnnouncementAttributes {
    id: string;
    associationId: string;
    createdById: string;
    title: string;
    content: string;
    type: AnnouncementType;
    target: AnnouncementTarget;
    priority: AnnouncementPriority;
    attachments: string;
    isPublished: boolean;
    publishedAt?: Date;
    expiresAt?: Date;
    isPinned: boolean;
    showOnDashboard: boolean;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get attachmentList(): string[];
    get isExpired(): boolean;
}
export default Announcement;
//# sourceMappingURL=Announcement.d.ts.map