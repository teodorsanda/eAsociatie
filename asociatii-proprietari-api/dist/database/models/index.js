"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserAssociation = exports.VendorStatus = exports.VendorCategory = exports.Vendor = exports.MessageStatus = exports.MessageType = exports.Message = exports.DocumentAccess = exports.DocumentType = exports.Document = exports.AnnouncementTarget = exports.AnnouncementType = exports.Announcement = exports.MaintenanceRequestType = exports.MaintenancePriority = exports.MaintenanceStatus = exports.MaintenanceCategory = exports.MaintenanceRequest = exports.MeetingStatus = exports.MeetingType = exports.Meeting = exports.PaymentSource = exports.PaymentStatus = exports.Payment = exports.ChargeStatus = exports.ApartmentCharge = exports.ExpenseVATType = exports.ExpenseCategory = exports.ExpenseAllocationType = exports.ExpenseLineItem = exports.ExpenseListStatus = exports.MonthlyExpenseList = exports.FundType = exports.Fund = exports.Apartment = exports.AccountingType = exports.AssociationType = exports.Association = exports.UserStatus = exports.UserRole = exports.User = exports.ManagementCompany = exports.sequelize = void 0;
const config_1 = require("../config");
Object.defineProperty(exports, "sequelize", { enumerable: true, get: function () { return config_1.sequelize; } });
const ManagementCompany_1 = require("./ManagementCompany");
Object.defineProperty(exports, "ManagementCompany", { enumerable: true, get: function () { return ManagementCompany_1.ManagementCompany; } });
const User_1 = require("./User");
Object.defineProperty(exports, "User", { enumerable: true, get: function () { return User_1.User; } });
Object.defineProperty(exports, "UserRole", { enumerable: true, get: function () { return User_1.UserRole; } });
Object.defineProperty(exports, "UserStatus", { enumerable: true, get: function () { return User_1.UserStatus; } });
const Association_1 = require("./Association");
Object.defineProperty(exports, "Association", { enumerable: true, get: function () { return Association_1.Association; } });
Object.defineProperty(exports, "AssociationType", { enumerable: true, get: function () { return Association_1.AssociationType; } });
Object.defineProperty(exports, "AccountingType", { enumerable: true, get: function () { return Association_1.AccountingType; } });
const Apartment_1 = require("./Apartment");
Object.defineProperty(exports, "Apartment", { enumerable: true, get: function () { return Apartment_1.Apartment; } });
const Fund_1 = require("./Fund");
Object.defineProperty(exports, "Fund", { enumerable: true, get: function () { return Fund_1.Fund; } });
Object.defineProperty(exports, "FundType", { enumerable: true, get: function () { return Fund_1.FundType; } });
const MonthlyExpenseList_1 = require("./MonthlyExpenseList");
Object.defineProperty(exports, "MonthlyExpenseList", { enumerable: true, get: function () { return MonthlyExpenseList_1.MonthlyExpenseList; } });
Object.defineProperty(exports, "ExpenseListStatus", { enumerable: true, get: function () { return MonthlyExpenseList_1.ExpenseListStatus; } });
const ExpenseLineItem_1 = require("./ExpenseLineItem");
Object.defineProperty(exports, "ExpenseLineItem", { enumerable: true, get: function () { return ExpenseLineItem_1.ExpenseLineItem; } });
Object.defineProperty(exports, "ExpenseAllocationType", { enumerable: true, get: function () { return ExpenseLineItem_1.ExpenseAllocationType; } });
Object.defineProperty(exports, "ExpenseCategory", { enumerable: true, get: function () { return ExpenseLineItem_1.ExpenseCategory; } });
Object.defineProperty(exports, "ExpenseVATType", { enumerable: true, get: function () { return ExpenseLineItem_1.ExpenseVATType; } });
const ApartmentCharge_1 = require("./ApartmentCharge");
Object.defineProperty(exports, "ApartmentCharge", { enumerable: true, get: function () { return ApartmentCharge_1.ApartmentCharge; } });
Object.defineProperty(exports, "ChargeStatus", { enumerable: true, get: function () { return ApartmentCharge_1.ChargeStatus; } });
const Payment_1 = require("./Payment");
Object.defineProperty(exports, "Payment", { enumerable: true, get: function () { return Payment_1.Payment; } });
Object.defineProperty(exports, "PaymentStatus", { enumerable: true, get: function () { return Payment_1.PaymentStatus; } });
Object.defineProperty(exports, "PaymentSource", { enumerable: true, get: function () { return Payment_1.PaymentSource; } });
const Meeting_1 = require("./Meeting");
Object.defineProperty(exports, "Meeting", { enumerable: true, get: function () { return Meeting_1.Meeting; } });
Object.defineProperty(exports, "MeetingType", { enumerable: true, get: function () { return Meeting_1.MeetingType; } });
Object.defineProperty(exports, "MeetingStatus", { enumerable: true, get: function () { return Meeting_1.MeetingStatus; } });
const MaintenanceRequest_1 = require("./MaintenanceRequest");
Object.defineProperty(exports, "MaintenanceRequest", { enumerable: true, get: function () { return MaintenanceRequest_1.MaintenanceRequest; } });
Object.defineProperty(exports, "MaintenanceCategory", { enumerable: true, get: function () { return MaintenanceRequest_1.MaintenanceCategory; } });
Object.defineProperty(exports, "MaintenanceStatus", { enumerable: true, get: function () { return MaintenanceRequest_1.MaintenanceStatus; } });
Object.defineProperty(exports, "MaintenancePriority", { enumerable: true, get: function () { return MaintenanceRequest_1.MaintenancePriority; } });
Object.defineProperty(exports, "MaintenanceRequestType", { enumerable: true, get: function () { return MaintenanceRequest_1.MaintenanceRequestType; } });
const Announcement_1 = require("./Announcement");
Object.defineProperty(exports, "Announcement", { enumerable: true, get: function () { return Announcement_1.Announcement; } });
Object.defineProperty(exports, "AnnouncementType", { enumerable: true, get: function () { return Announcement_1.AnnouncementType; } });
Object.defineProperty(exports, "AnnouncementTarget", { enumerable: true, get: function () { return Announcement_1.AnnouncementTarget; } });
const Document_1 = require("./Document");
Object.defineProperty(exports, "Document", { enumerable: true, get: function () { return Document_1.Document; } });
Object.defineProperty(exports, "DocumentType", { enumerable: true, get: function () { return Document_1.DocumentType; } });
Object.defineProperty(exports, "DocumentAccess", { enumerable: true, get: function () { return Document_1.DocumentAccess; } });
const Message_1 = require("./Message");
Object.defineProperty(exports, "Message", { enumerable: true, get: function () { return Message_1.Message; } });
Object.defineProperty(exports, "MessageType", { enumerable: true, get: function () { return Message_1.MessageType; } });
Object.defineProperty(exports, "MessageStatus", { enumerable: true, get: function () { return Message_1.MessageStatus; } });
const Vendor_1 = require("./Vendor");
Object.defineProperty(exports, "Vendor", { enumerable: true, get: function () { return Vendor_1.Vendor; } });
Object.defineProperty(exports, "VendorCategory", { enumerable: true, get: function () { return Vendor_1.VendorCategory; } });
Object.defineProperty(exports, "VendorStatus", { enumerable: true, get: function () { return Vendor_1.VendorStatus; } });
const UserAssociation_1 = require("./UserAssociation");
Object.defineProperty(exports, "UserAssociation", { enumerable: true, get: function () { return UserAssociation_1.UserAssociation; } });
// =======================
// ASSOCIATION DEFINITIONS
// =======================
// ManagementCompany - User
ManagementCompany_1.ManagementCompany.hasMany(User_1.User, {
    foreignKey: 'managementCompanyId',
    as: 'users',
});
User_1.User.belongsTo(ManagementCompany_1.ManagementCompany, {
    foreignKey: 'managementCompanyId',
    as: 'managementCompany',
});
// ManagementCompany - Association
ManagementCompany_1.ManagementCompany.hasMany(Association_1.Association, {
    foreignKey: 'managementCompanyId',
    as: 'associations',
});
Association_1.Association.belongsTo(ManagementCompany_1.ManagementCompany, {
    foreignKey: 'managementCompanyId',
    as: 'managementCompany',
});
// Association - Apartment
Association_1.Association.hasMany(Apartment_1.Apartment, {
    foreignKey: 'associationId',
    as: 'apartments',
});
Apartment_1.Apartment.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// Association - Fund
Association_1.Association.hasMany(Fund_1.Fund, {
    foreignKey: 'associationId',
    as: 'funds',
});
Fund_1.Fund.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// Association - MonthlyExpenseList
Association_1.Association.hasMany(MonthlyExpenseList_1.MonthlyExpenseList, {
    foreignKey: 'associationId',
    as: 'expenseLists',
});
MonthlyExpenseList_1.MonthlyExpenseList.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// MonthlyExpenseList - ExpenseLineItem
MonthlyExpenseList_1.MonthlyExpenseList.hasMany(ExpenseLineItem_1.ExpenseLineItem, {
    foreignKey: 'expenseListId',
    as: 'lineItems',
});
ExpenseLineItem_1.ExpenseLineItem.belongsTo(MonthlyExpenseList_1.MonthlyExpenseList, {
    foreignKey: 'expenseListId',
    as: 'expenseList',
});
// MonthlyExpenseList - ApartmentCharge
MonthlyExpenseList_1.MonthlyExpenseList.hasMany(ApartmentCharge_1.ApartmentCharge, {
    foreignKey: 'expenseListId',
    as: 'apartmentCharges',
});
ApartmentCharge_1.ApartmentCharge.belongsTo(MonthlyExpenseList_1.MonthlyExpenseList, {
    foreignKey: 'expenseListId',
    as: 'expenseList',
});
// Apartment - ApartmentCharge
Apartment_1.Apartment.hasMany(ApartmentCharge_1.ApartmentCharge, {
    foreignKey: 'apartmentId',
    as: 'charges',
});
ApartmentCharge_1.ApartmentCharge.belongsTo(Apartment_1.Apartment, {
    foreignKey: 'apartmentId',
    as: 'apartment',
});
// Apartment - Owner
Apartment_1.Apartment.belongsTo(User_1.User, {
    foreignKey: 'ownerId',
    as: 'owner',
});
User_1.User.hasMany(Apartment_1.Apartment, {
    foreignKey: 'ownerId',
    as: 'ownedApartments',
});
// Apartment - Tenant
Apartment_1.Apartment.belongsTo(User_1.User, {
    foreignKey: 'tenantId',
    as: 'tenant',
});
User_1.User.hasMany(Apartment_1.Apartment, {
    foreignKey: 'tenantId',
    as: 'rentedApartments',
});
// ApartmentCharge - Owner
ApartmentCharge_1.ApartmentCharge.belongsTo(User_1.User, {
    foreignKey: 'ownerId',
    as: 'owner',
});
User_1.User.hasMany(ApartmentCharge_1.ApartmentCharge, {
    foreignKey: 'ownerId',
    as: 'charges',
});
// ApartmentCharge - Tenant
ApartmentCharge_1.ApartmentCharge.belongsTo(User_1.User, {
    foreignKey: 'tenantId',
    as: 'tenant',
});
// Payment - Apartment
Apartment_1.Apartment.hasMany(Payment_1.Payment, {
    foreignKey: 'apartmentId',
    as: 'payments',
});
Payment_1.Payment.belongsTo(Apartment_1.Apartment, {
    foreignKey: 'apartmentId',
    as: 'apartment',
});
// Payment - Owner
Payment_1.Payment.belongsTo(User_1.User, {
    foreignKey: 'ownerId',
    as: 'owner',
});
User_1.User.hasMany(Payment_1.Payment, {
    foreignKey: 'ownerId',
    as: 'payments',
});
// Payment - Charge
ApartmentCharge_1.ApartmentCharge.hasMany(Payment_1.Payment, {
    foreignKey: 'chargeId',
    as: 'payments',
});
Payment_1.Payment.belongsTo(ApartmentCharge_1.ApartmentCharge, {
    foreignKey: 'chargeId',
    as: 'charge',
});
// Meeting - Association
Association_1.Association.hasMany(Meeting_1.Meeting, {
    foreignKey: 'associationId',
    as: 'meetings',
});
Meeting_1.Meeting.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// Meeting - CreatedBy User
Meeting_1.Meeting.belongsTo(User_1.User, {
    foreignKey: 'createdById',
    as: 'creator',
});
User_1.User.hasMany(Meeting_1.Meeting, {
    foreignKey: 'createdById',
    as: 'createdMeetings',
});
// MaintenanceRequest - Association
Association_1.Association.hasMany(MaintenanceRequest_1.MaintenanceRequest, {
    foreignKey: 'associationId',
    as: 'maintenanceRequests',
});
MaintenanceRequest_1.MaintenanceRequest.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// MaintenanceRequest - Apartment
Apartment_1.Apartment.hasMany(MaintenanceRequest_1.MaintenanceRequest, {
    foreignKey: 'apartmentId',
    as: 'maintenanceRequests',
});
MaintenanceRequest_1.MaintenanceRequest.belongsTo(Apartment_1.Apartment, {
    foreignKey: 'apartmentId',
    as: 'apartment',
});
// MaintenanceRequest - SubmittedBy User
MaintenanceRequest_1.MaintenanceRequest.belongsTo(User_1.User, {
    foreignKey: 'submittedById',
    as: 'submitter',
});
User_1.User.hasMany(MaintenanceRequest_1.MaintenanceRequest, {
    foreignKey: 'submittedById',
    as: 'submittedMaintenanceRequests',
});
// MaintenanceRequest - AssignedTo User
MaintenanceRequest_1.MaintenanceRequest.belongsTo(User_1.User, {
    foreignKey: 'assignedToId',
    as: 'assignee',
});
// MaintenanceRequest - Vendor
MaintenanceRequest_1.MaintenanceRequest.belongsTo(Vendor_1.Vendor, {
    foreignKey: 'vendorId',
    as: 'vendor',
});
Vendor_1.Vendor.hasMany(MaintenanceRequest_1.MaintenanceRequest, {
    foreignKey: 'vendorId',
    as: 'jobs',
});
// Announcement - Association
Association_1.Association.hasMany(Announcement_1.Announcement, {
    foreignKey: 'associationId',
    as: 'announcements',
});
Announcement_1.Announcement.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// Announcement - CreatedBy User
Announcement_1.Announcement.belongsTo(User_1.User, {
    foreignKey: 'createdById',
    as: 'creator',
});
User_1.User.hasMany(Announcement_1.Announcement, {
    foreignKey: 'createdById',
    as: 'announcements',
});
// Document - Association
Association_1.Association.hasMany(Document_1.Document, {
    foreignKey: 'associationId',
    as: 'documents',
});
Document_1.Document.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// Document - UploadedBy User
Document_1.Document.belongsTo(User_1.User, {
    foreignKey: 'uploadedById',
    as: 'uploader',
});
User_1.User.hasMany(Document_1.Document, {
    foreignKey: 'uploadedById',
    as: 'uploadedDocuments',
});
// Message - Association
Association_1.Association.hasMany(Message_1.Message, {
    foreignKey: 'associationId',
    as: 'messages',
});
Message_1.Message.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// Message - Sender
Message_1.Message.belongsTo(User_1.User, {
    foreignKey: 'senderId',
    as: 'sender',
});
User_1.User.hasMany(Message_1.Message, {
    foreignKey: 'senderId',
    as: 'sentMessages',
});
// Message - Recipient
Message_1.Message.belongsTo(User_1.User, {
    foreignKey: 'recipientId',
    as: 'recipient',
});
User_1.User.hasMany(Message_1.Message, {
    foreignKey: 'recipientId',
    as: 'receivedMessages',
});
// UserAssociation - User
User_1.User.hasMany(UserAssociation_1.UserAssociation, {
    foreignKey: 'userId',
    as: 'associations',
});
UserAssociation_1.UserAssociation.belongsTo(User_1.User, {
    foreignKey: 'userId',
    as: 'user',
});
// UserAssociation - Association
Association_1.Association.hasMany(UserAssociation_1.UserAssociation, {
    foreignKey: 'associationId',
    as: 'userAssociations',
});
UserAssociation_1.UserAssociation.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
// UserAssociation - Apartment
Apartment_1.Apartment.hasMany(UserAssociation_1.UserAssociation, {
    foreignKey: 'apartmentId',
    as: 'userAssociations',
});
UserAssociation_1.UserAssociation.belongsTo(Apartment_1.Apartment, {
    foreignKey: 'apartmentId',
    as: 'apartment',
});
// UserAssociation - ManagementCompany
ManagementCompany_1.ManagementCompany.hasMany(UserAssociation_1.UserAssociation, {
    foreignKey: 'managementCompanyId',
    as: 'userAssociations',
});
UserAssociation_1.UserAssociation.belongsTo(ManagementCompany_1.ManagementCompany, {
    foreignKey: 'managementCompanyId',
    as: 'managementCompany',
});
// Vendor - Association
Association_1.Association.hasMany(Vendor_1.Vendor, {
    foreignKey: 'associationId',
    as: 'vendors',
});
Vendor_1.Vendor.belongsTo(Association_1.Association, {
    foreignKey: 'associationId',
    as: 'association',
});
exports.default = {
    sequelize: config_1.sequelize,
    ManagementCompany: ManagementCompany_1.ManagementCompany,
    User: User_1.User,
    UserRole: User_1.UserRole,
    UserStatus: User_1.UserStatus,
    Association: Association_1.Association,
    AssociationType: Association_1.AssociationType,
    AccountingType: Association_1.AccountingType,
    Apartment: Apartment_1.Apartment,
    Fund: Fund_1.Fund,
    FundType: Fund_1.FundType,
    MonthlyExpenseList: MonthlyExpenseList_1.MonthlyExpenseList,
    ExpenseListStatus: MonthlyExpenseList_1.ExpenseListStatus,
    ExpenseLineItem: ExpenseLineItem_1.ExpenseLineItem,
    ExpenseAllocationType: ExpenseLineItem_1.ExpenseAllocationType,
    ExpenseCategory: ExpenseLineItem_1.ExpenseCategory,
    ExpenseVATType: ExpenseLineItem_1.ExpenseVATType,
    ApartmentCharge: ApartmentCharge_1.ApartmentCharge,
    ChargeStatus: ApartmentCharge_1.ChargeStatus,
    Payment: Payment_1.Payment,
    PaymentStatus: Payment_1.PaymentStatus,
    PaymentSource: Payment_1.PaymentSource,
    Meeting: Meeting_1.Meeting,
    MeetingType: Meeting_1.MeetingType,
    MeetingStatus: Meeting_1.MeetingStatus,
    MaintenanceRequest: MaintenanceRequest_1.MaintenanceRequest,
    MaintenanceCategory: MaintenanceRequest_1.MaintenanceCategory,
    MaintenanceStatus: MaintenanceRequest_1.MaintenanceStatus,
    MaintenancePriority: MaintenanceRequest_1.MaintenancePriority,
    MaintenanceRequestType: MaintenanceRequest_1.MaintenanceRequestType,
    Announcement: Announcement_1.Announcement,
    AnnouncementType: Announcement_1.AnnouncementType,
    AnnouncementTarget: Announcement_1.AnnouncementTarget,
    Document: Document_1.Document,
    DocumentType: Document_1.DocumentType,
    DocumentAccess: Document_1.DocumentAccess,
    Message: Message_1.Message,
    MessageType: Message_1.MessageType,
    MessageStatus: Message_1.MessageStatus,
    Vendor: Vendor_1.Vendor,
    VendorCategory: Vendor_1.VendorCategory,
    VendorStatus: Vendor_1.VendorStatus,
    UserAssociation: UserAssociation_1.UserAssociation,
};
//# sourceMappingURL=index.js.map