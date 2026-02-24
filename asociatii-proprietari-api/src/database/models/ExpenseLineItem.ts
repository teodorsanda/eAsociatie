import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config';

export enum ExpenseAllocationType {
  SHARE_PERCENTAGE = 'share_percentage',     // Cota-parte indiviza
  NUMBER_OF_PERSONS = 'number_of_persons',   // Pe numar de persoane
  PER_APARTMENT = 'per_apartment',           // Pe apartament / Pe beneficiari
  METERED_CONSUMPTION = 'metered_consumption', // Pe consumatori tehnici
}

export enum ExpenseCategory {
  BUILDING_INSURANCE = 'building_insurance',         // Asigurare imobil
  ELEVATOR_MAINTENANCE = 'elevator_maintenance',    // Intretinere lift
  STRUCTURAL_REPAIRS = 'structural_repairs',        // Reparatii structurale
  COMMON_AREA_CLEANING = 'common_area_cleaning',   // Curatenie spatii comune
  GARBAGE_COLLECTION = 'garbage_collection',        // Salubrizare
  COLD_WATER = 'cold_water',                         // Apa rece
  HOT_WATER = 'hot_water',                           // Apa calda
  HEATING = 'heating',                              // Incalzire
  ELECTRICITY = 'electricity',                       // Electricitate
  GAS = 'gas',                                       // Gaz
  INTERCOM = 'intercom',                             // Interfon
  MAILBOX = 'mailbox',                              // Cutie postala
  BUILDING_REPAIRS = 'building_repairs',            // Reparatii cladire
  PAINTING = 'painting',                             // Zugraveli
  GARDEN_MAINTENANCE = 'garden_maintenance',        // Intretinere spatiu verde
  SECURITY = 'security',                            // Paza
  OTHER = 'other',                                  // Altele
}

export enum ExpenseVATType {
  NONE = 'none',
  STANDARD = 'standard',
  REDUCED = 'reduced',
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

interface ExpenseLineItemCreationAttributes extends Optional<ExpenseLineItemAttributes, 'id' | 'description' | 'vatAmount' | 'invoiceNumber' | 'invoiceDate' | 'vendorName' | 'meterId' | 'previousReading' | 'currentReading' | 'consumption' | 'unitPrice' | 'isPublished'> {}

export class ExpenseLineItem extends Model<ExpenseLineItemAttributes, ExpenseLineItemCreationAttributes> implements ExpenseLineItemAttributes {
  public id!: string;
  public expenseListId!: string;
  public name!: string;
  public description?: string;
  public category!: ExpenseCategory;
  public allocationType!: ExpenseAllocationType;
  public totalAmount!: number;
  public vatType!: ExpenseVATType;
  public vatAmount!: number;
  public vatPercentage!: number;
  public invoiceNumber?: string;
  public invoiceDate?: Date;
  public vendorName?: string;
  public meterId?: string;
  public previousReading?: number;
  public currentReading?: number;
  public consumption?: number;
  public unitPrice?: number;
  public isPublished!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get netAmount(): number {
    return this.totalAmount - this.vatAmount;
  }

  public get totalWithVAT(): number {
    return this.totalAmount;
  }
}

ExpenseLineItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    expenseListId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'expense_list_id',
      references: {
        model: 'monthly_expense_lists',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    category: {
      type: DataTypes.ENUM(...Object.values(ExpenseCategory)),
      allowNull: false,
    },
    allocationType: {
      type: DataTypes.ENUM(...Object.values(ExpenseAllocationType)),
      allowNull: false,
      field: 'allocation_type',
    },
    totalAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      field: 'total_amount',
    },
    vatType: {
      type: DataTypes.ENUM(...Object.values(ExpenseVATType)),
      allowNull: false,
      defaultValue: ExpenseVATType.NONE,
      field: 'vat_type',
    },
    vatAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'vat_amount',
    },
    vatPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'vat_percentage',
    },
    invoiceNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'invoice_number',
    },
    invoiceDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'invoice_date',
    },
    vendorName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'vendor_name',
    },
    meterId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'meter_id',
    },
    previousReading: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'previous_reading',
    },
    currentReading: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'current_reading',
    },
    consumption: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    unitPrice: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: true,
      field: 'unit_price',
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_published',
    },
  },
  {
    sequelize,
    tableName: 'expense_line_items',
    timestamps: true,
    underscored: true,
  }
);

export default ExpenseLineItem;
