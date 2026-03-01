import { sequelize } from '../config';
import { ManagementCompany } from './ManagementCompany';
import { User, UserRole, UserStatus } from './User';
import { Association, AssociationType, AccountingType } from './Association';
import { Apartment } from './Apartment';
import { Fund, FundType } from './Fund';
import { MonthlyExpenseList, ExpenseListStatus } from './MonthlyExpenseList';
import { ExpenseLineItem, ExpenseAllocationType, ExpenseCategory, ExpenseVATType } from './ExpenseLineItem';
import { ApartmentCharge, ChargeStatus } from './ApartmentCharge';
import { Payment, PaymentStatus, PaymentSource } from './Payment';
import { Meeting, MeetingType, MeetingStatus, CalendarProvider } from './Meeting';
import { MaintenanceRequest, MaintenanceCategory, MaintenanceStatus, MaintenancePriority, MaintenanceRequestType } from './MaintenanceRequest';
import { Announcement, AnnouncementType, AnnouncementTarget } from './Announcement';
import { Document, DocumentType, DocumentAccess } from './Document';
import { Message, MessageType, MessageStatus } from './Message';
import { Vendor, VendorCategory, VendorStatus } from './Vendor';
import { UserAssociation } from './UserAssociation';
import { AuditLog, AuditAction, AuditResource } from './AuditLog';
import { UtilityPayment, UtilityType, UtilityPaymentStatus, PaymentFrequency } from './UtilityPayment';

// =======================
// ASSOCIATION DEFINITIONS
// =======================

// ManagementCompany - User
ManagementCompany.hasMany(User, {
  foreignKey: 'managementCompanyId',
  as: 'users',
});

User.belongsTo(ManagementCompany, {
  foreignKey: 'managementCompanyId',
  as: 'managementCompany',
});

// ManagementCompany - Association
ManagementCompany.hasMany(Association, {
  foreignKey: 'managementCompanyId',
  as: 'associations',
});

Association.belongsTo(ManagementCompany, {
  foreignKey: 'managementCompanyId',
  as: 'managementCompany',
});

// Association - Apartment
Association.hasMany(Apartment, {
  foreignKey: 'associationId',
  as: 'apartments',
});

Apartment.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// Association - Fund
Association.hasMany(Fund, {
  foreignKey: 'associationId',
  as: 'funds',
});

Fund.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// Association - MonthlyExpenseList
Association.hasMany(MonthlyExpenseList, {
  foreignKey: 'associationId',
  as: 'expenseLists',
});

MonthlyExpenseList.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// MonthlyExpenseList - ExpenseLineItem
MonthlyExpenseList.hasMany(ExpenseLineItem, {
  foreignKey: 'expenseListId',
  as: 'lineItems',
});

ExpenseLineItem.belongsTo(MonthlyExpenseList, {
  foreignKey: 'expenseListId',
  as: 'expenseList',
});

// MonthlyExpenseList - ApartmentCharge
MonthlyExpenseList.hasMany(ApartmentCharge, {
  foreignKey: 'expenseListId',
  as: 'apartmentCharges',
});

ApartmentCharge.belongsTo(MonthlyExpenseList, {
  foreignKey: 'expenseListId',
  as: 'expenseList',
});

// Apartment - ApartmentCharge
Apartment.hasMany(ApartmentCharge, {
  foreignKey: 'apartmentId',
  as: 'charges',
});

ApartmentCharge.belongsTo(Apartment, {
  foreignKey: 'apartmentId',
  as: 'apartment',
});

// Apartment - Owner
Apartment.belongsTo(User, {
  foreignKey: 'ownerId',
  as: 'owner',
});

User.hasMany(Apartment, {
  foreignKey: 'ownerId',
  as: 'ownedApartments',
});

// Apartment - Tenant
Apartment.belongsTo(User, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

User.hasMany(Apartment, {
  foreignKey: 'tenantId',
  as: 'rentedApartments',
});

// ApartmentCharge - Owner
ApartmentCharge.belongsTo(User, {
  foreignKey: 'ownerId',
  as: 'owner',
});

User.hasMany(ApartmentCharge, {
  foreignKey: 'ownerId',
  as: 'charges',
});

// ApartmentCharge - Tenant
ApartmentCharge.belongsTo(User, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// Payment - Apartment
Apartment.hasMany(Payment, {
  foreignKey: 'apartmentId',
  as: 'payments',
});

Payment.belongsTo(Apartment, {
  foreignKey: 'apartmentId',
  as: 'apartment',
});

// Payment - Owner
Payment.belongsTo(User, {
  foreignKey: 'ownerId',
  as: 'owner',
});

User.hasMany(Payment, {
  foreignKey: 'ownerId',
  as: 'payments',
});

// Payment - Charge
ApartmentCharge.hasMany(Payment, {
  foreignKey: 'chargeId',
  as: 'payments',
});

Payment.belongsTo(ApartmentCharge, {
  foreignKey: 'chargeId',
  as: 'charge',
});

// Meeting - Association
Association.hasMany(Meeting, {
  foreignKey: 'associationId',
  as: 'meetings',
});

Meeting.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// Meeting - CreatedBy User
Meeting.belongsTo(User, {
  foreignKey: 'createdById',
  as: 'creator',
});

User.hasMany(Meeting, {
  foreignKey: 'createdById',
  as: 'createdMeetings',
});

// MaintenanceRequest - Association
Association.hasMany(MaintenanceRequest, {
  foreignKey: 'associationId',
  as: 'maintenanceRequests',
});

MaintenanceRequest.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// MaintenanceRequest - Apartment
Apartment.hasMany(MaintenanceRequest, {
  foreignKey: 'apartmentId',
  as: 'maintenanceRequests',
});

MaintenanceRequest.belongsTo(Apartment, {
  foreignKey: 'apartmentId',
  as: 'apartment',
});

// MaintenanceRequest - SubmittedBy User
MaintenanceRequest.belongsTo(User, {
  foreignKey: 'submittedById',
  as: 'submitter',
});

User.hasMany(MaintenanceRequest, {
  foreignKey: 'submittedById',
  as: 'submittedMaintenanceRequests',
});

// MaintenanceRequest - AssignedTo User
MaintenanceRequest.belongsTo(User, {
  foreignKey: 'assignedToId',
  as: 'assignee',
});

// MaintenanceRequest - Vendor
MaintenanceRequest.belongsTo(Vendor, {
  foreignKey: 'vendorId',
  as: 'vendor',
});

Vendor.hasMany(MaintenanceRequest, {
  foreignKey: 'vendorId',
  as: 'jobs',
});

// Announcement - Association
Association.hasMany(Announcement, {
  foreignKey: 'associationId',
  as: 'announcements',
});

Announcement.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// Announcement - CreatedBy User
Announcement.belongsTo(User, {
  foreignKey: 'createdById',
  as: 'creator',
});

User.hasMany(Announcement, {
  foreignKey: 'createdById',
  as: 'announcements',
});

// Document - Association
Association.hasMany(Document, {
  foreignKey: 'associationId',
  as: 'documents',
});

Document.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// Document - UploadedBy User
Document.belongsTo(User, {
  foreignKey: 'uploadedById',
  as: 'uploader',
});

User.hasMany(Document, {
  foreignKey: 'uploadedById',
  as: 'uploadedDocuments',
});

// Message - Association
Association.hasMany(Message, {
  foreignKey: 'associationId',
  as: 'messages',
});

Message.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// Message - Sender
Message.belongsTo(User, {
  foreignKey: 'senderId',
  as: 'sender',
});

User.hasMany(Message, {
  foreignKey: 'senderId',
  as: 'sentMessages',
});

// Message - Recipient
Message.belongsTo(User, {
  foreignKey: 'recipientId',
  as: 'recipient',
});

User.hasMany(Message, {
  foreignKey: 'recipientId',
  as: 'receivedMessages',
});

// UserAssociation - User
User.hasMany(UserAssociation, {
  foreignKey: 'userId',
  as: 'associations',
});

UserAssociation.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// UserAssociation - Association
Association.hasMany(UserAssociation, {
  foreignKey: 'associationId',
  as: 'userAssociations',
});

UserAssociation.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// UserAssociation - Apartment
Apartment.hasMany(UserAssociation, {
  foreignKey: 'apartmentId',
  as: 'userAssociations',
});

UserAssociation.belongsTo(Apartment, {
  foreignKey: 'apartmentId',
  as: 'apartment',
});

// UserAssociation - ManagementCompany
ManagementCompany.hasMany(UserAssociation, {
  foreignKey: 'managementCompanyId',
  as: 'userAssociations',
});

UserAssociation.belongsTo(ManagementCompany, {
  foreignKey: 'managementCompanyId',
  as: 'managementCompany',
});

// Vendor - Association
Association.hasMany(Vendor, {
  foreignKey: 'associationId',
  as: 'vendors',
});

Vendor.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// UtilityPayment - Association
Association.hasMany(UtilityPayment, {
  foreignKey: 'associationId',
  as: 'utilityPayments',
});

UtilityPayment.belongsTo(Association, {
  foreignKey: 'associationId',
  as: 'association',
});

// UtilityPayment - Apartment
Apartment.hasMany(UtilityPayment, {
  foreignKey: 'apartmentId',
  as: 'utilityPayments',
});

UtilityPayment.belongsTo(Apartment, {
  foreignKey: 'apartmentId',
  as: 'apartment',
});

// UtilityPayment - Owner User
UtilityPayment.belongsTo(User, {
  foreignKey: 'ownerId',
  as: 'owner',
});

// UtilityPayment - Tenant User
UtilityPayment.belongsTo(User, {
  foreignKey: 'tenantId',
  as: 'tenant',
});

// UtilityPayment - CreatedBy User
UtilityPayment.belongsTo(User, {
  foreignKey: 'createdById',
  as: 'creator',
});

// =======================
// EXPORT ALL MODELS
// =======================

export {
  sequelize,
  ManagementCompany,
  User,
  UserRole,
  UserStatus,
  Association,
  AssociationType,
  AccountingType,
  Apartment,
  Fund,
  FundType,
  MonthlyExpenseList,
  ExpenseListStatus,
  ExpenseLineItem,
  ExpenseAllocationType,
  ExpenseCategory,
  ExpenseVATType,
  ApartmentCharge,
  ChargeStatus,
  Payment,
  PaymentStatus,
  PaymentSource,
  Meeting,
  MeetingType,
  MeetingStatus,
  MaintenanceRequest,
  MaintenanceCategory,
  MaintenanceStatus,
  MaintenancePriority,
  MaintenanceRequestType,
  Announcement,
  AnnouncementType,
  AnnouncementTarget,
  Document,
  DocumentType,
  DocumentAccess,
  Message,
  MessageType,
  MessageStatus,
  Vendor,
  VendorCategory,
  VendorStatus,
  UserAssociation,
  AuditLog,
  AuditAction,
  AuditResource,
  UtilityPayment,
  UtilityType,
  UtilityPaymentStatus,
  PaymentFrequency,
  CalendarProvider,
};

export default {
  sequelize,
  ManagementCompany,
  User,
  UserRole,
  UserStatus,
  Association,
  AssociationType,
  AccountingType,
  Apartment,
  Fund,
  FundType,
  MonthlyExpenseList,
  ExpenseListStatus,
  ExpenseLineItem,
  ExpenseAllocationType,
  ExpenseCategory,
  ExpenseVATType,
  ApartmentCharge,
  ChargeStatus,
  Payment,
  PaymentStatus,
  PaymentSource,
  Meeting,
  MeetingType,
  MeetingStatus,
  MaintenanceRequest,
  MaintenanceCategory,
  MaintenanceStatus,
  MaintenancePriority,
  MaintenanceRequestType,
  Announcement,
  AnnouncementType,
  AnnouncementTarget,
  Document,
  DocumentType,
  DocumentAccess,
  Message,
  MessageType,
  MessageStatus,
  Vendor,
  VendorCategory,
  VendorStatus,
  UserAssociation,
  AuditLog,
  AuditAction,
  AuditResource,
  UtilityPayment,
  UtilityType,
  UtilityPaymentStatus,
  PaymentFrequency,
  CalendarProvider,
};
