import { Model, Optional } from 'sequelize';
export declare enum DocumentType {
    FOUNDING_DOCUMENT = "founding_document",// Acte constitutive
    MEETING_MINUTES = "meeting_minutes",// Procese verbale
    FINANCIAL_REPORT = "financial_report",// Rapoarte financiare
    CONTRACT = "contract",// Contracte
    INSURANCE = "insurance",// Asigurari
    INVOICE = "invoice",// Facturi
    RECEIPT = "receipt",// Chitante
    TECHNICAL = "technical",// Documentatii tehnice
    CORRESPONDENCE = "correspondence",// Corespondenta
    OTHER = "other"
}
export declare enum DocumentAccess {
    ADMIN_ONLY = "admin_only",// Doar administratorii
    OWNERS_ONLY = "owners_only",// Doar proprietarii
    ALL_RESIDENTS = "all_residents"
}
interface DocumentAttributes {
    id: string;
    associationId: string;
    uploadedById: string;
    name: string;
    description?: string;
    type: DocumentType;
    folderId?: string;
    access: DocumentAccess;
    fileName: string;
    fileSize: number;
    mimeType: string;
    fileUrl: string;
    thumbnailUrl?: string;
    version: number;
    previousVersionId?: string;
    isArchived: boolean;
    archivedAt?: Date;
    archivedById?: string;
    expiresAt?: Date;
    tags: string;
    createdAt?: Date;
    updatedAt?: Date;
}
interface DocumentCreationAttributes extends Optional<DocumentAttributes, 'id' | 'description' | 'folderId' | 'thumbnailUrl' | 'version' | 'previousVersionId' | 'isArchived' | 'archivedAt' | 'archivedById' | 'expiresAt' | 'tags'> {
}
export declare class Document extends Model<DocumentAttributes, DocumentCreationAttributes> implements DocumentAttributes {
    id: string;
    associationId: string;
    uploadedById: string;
    name: string;
    description?: string;
    type: DocumentType;
    folderId?: string;
    access: DocumentAccess;
    fileName: string;
    fileSize: number;
    mimeType: string;
    fileUrl: string;
    thumbnailUrl?: string;
    version: number;
    previousVersionId?: string;
    isArchived: boolean;
    archivedAt?: Date;
    archivedById?: string;
    expiresAt?: Date;
    tags: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get tagList(): string[];
    get fileExtension(): string;
}
export default Document;
//# sourceMappingURL=Document.d.ts.map