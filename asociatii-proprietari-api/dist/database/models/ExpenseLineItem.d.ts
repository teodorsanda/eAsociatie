import { Model, Optional } from 'sequelize';
export declare enum ExpenseAllocationType {
    SHARE_PERCENTAGE = "share_percentage",// Cota-parte indiviza
    NUMBER_OF_PERSONS = "number_of_persons",// Pe numar de persoane
    PER_APARTMENT = "per_apartment",// Pe apartament / Pe beneficiari
    METERED_CONSUMPTION = "metered_consumption"
}
export declare enum ExpenseCategory {
    BUILDING_INSURANCE = "building_insurance",// Asigurare imobil
    ELEVATOR_MAINTENANCE = "elevator_maintenance",// Intretinere lift
    STRUCTURAL_REPAIRS = "structural_repairs",// Reparatii structurale
    COMMON_AREA_CLEANING = "common_area_cleaning",// Curatenie spatii comune
    GARBAGE_COLLECTION = "garbage_collection",// Salubrizare
    COLD_WATER = "cold_water",// Apa rece
    HOT_WATER = "hot_water",// Apa calda
    HEATING = "heating",// Incalzire
    ELECTRICITY = "electricity",// Electricitate
    GAS = "gas",// Gaz
    INTERCOM = "intercom",// Interfon
    MAILBOX = "mailbox",// Cutie postala
    BUILDING_REPAIRS = "building_repairs",// Reparatii cladire
    PAINTING = "painting",// Zugraveli
    GARDEN_MAINTENANCE = "garden_maintenance",// Intretinere spatiu verde
    SECURITY = "security",// Paza
    OTHER = "other"
}
export declare enum ExpenseVATType {
    NONE = "none",
    STANDARD = "standard",
    REDUCED = "reduced"
}
interface ExpenseLineItemAttributes {
    id: string;
    expenseListId: string;
    name: string;
    description?: string;
    category: ExpenseCategory;
    allocationType: ExpenseAllocationType;
    totalAmount: number;
    vatType: ExpenseVATType;
    vatAmount: number;
    vatPercentage: number;
    invoiceNumber?: string;
    invoiceDate?: Date;
    vendorName?: string;
    meterId?: string;
    previousReading?: number;
    currentReading?: number;
    consumption?: number;
    unitPrice?: number;
    isPublished: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
interface ExpenseLineItemCreationAttributes extends Optional<ExpenseLineItemAttributes, 'id' | 'description' | 'vatAmount' | 'invoiceNumber' | 'invoiceDate' | 'vendorName' | 'meterId' | 'previousReading' | 'currentReading' | 'consumption' | 'unitPrice' | 'isPublished'> {
}
export declare class ExpenseLineItem extends Model<ExpenseLineItemAttributes, ExpenseLineItemCreationAttributes> implements ExpenseLineItemAttributes {
    id: string;
    expenseListId: string;
    name: string;
    description?: string;
    category: ExpenseCategory;
    allocationType: ExpenseAllocationType;
    totalAmount: number;
    vatType: ExpenseVATType;
    vatAmount: number;
    vatPercentage: number;
    invoiceNumber?: string;
    invoiceDate?: Date;
    vendorName?: string;
    meterId?: string;
    previousReading?: number;
    currentReading?: number;
    consumption?: number;
    unitPrice?: number;
    isPublished: boolean;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get netAmount(): number;
    get totalWithVAT(): number;
}
export default ExpenseLineItem;
//# sourceMappingURL=ExpenseLineItem.d.ts.map