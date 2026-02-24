"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sequelize_1 = require("sequelize");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/reports/:associationId/monthly-income-expense - Monthly Income and Expense Report
router.get('/:associationId/monthly-income-expense', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { year, month } = req.query;
        const startDate = new Date(Number(year), Number(month) - 1, 1);
        const endDate = new Date(Number(year), Number(month), 0);
        // Get all payments in the period
        const payments = await models_1.Payment.findAll({
            where: {
                associationId,
                paymentDate: { [sequelize_1.Op.between]: [startDate, endDate] },
                status: models_1.PaymentStatus.COMPLETED,
            },
        });
        // Get all expense line items in the period
        const expenseItems = await models_1.ExpenseLineItem.findAll({
            include: [{
                    model: models_1.MonthlyExpenseList,
                    as: 'expenseList',
                    where: { associationId },
                }],
        });
        const totalIncome = payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const totalExpenses = expenseItems.reduce((sum, item) => sum + Number(item.totalAmount), 0);
        res.json({
            success: true,
            data: {
                period: { year: Number(year), month: Number(month) },
                income: totalIncome,
                expenses: totalExpenses,
                netBalance: totalIncome - totalExpenses,
                paymentCount: payments.length,
                expenseItemCount: expenseItems.length,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/reports/:associationId/fund-balance - Fund Balance Report
router.get('/:associationId/fund-balance', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const funds = await models_1.Fund.findAll({
            where: { associationId },
        });
        const fundBalances = funds.map(fund => ({
            id: fund.id,
            name: fund.name,
            type: fund.type,
            balance: fund.currentBalance,
            targetAmount: fund.targetAmount,
        }));
        const totalBalance = fundBalances.reduce((sum, f) => sum + Number(f.balance), 0);
        res.json({
            success: true,
            data: {
                funds: fundBalances,
                totalBalance,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/reports/:associationId/debtors - Debtor Report (Lista restantierilor)
router.get('/:associationId/debtors', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        // Get all unpaid charges
        const unpaidCharges = await models_1.ApartmentCharge.findAll({
            where: {
                status: { [sequelize_1.Op.ne]: models_1.ChargeStatus.PAID },
                dueDate: { [sequelize_1.Op.lt]: new Date() },
            },
            include: [{
                    model: models_1.Apartment,
                    as: 'apartment',
                    where: { associationId },
                    include: [{
                            model: require('../database/models').User,
                            as: 'owner',
                        }],
                }],
        });
        // Group by aging buckets
        const today = new Date();
        const debtors = unpaidCharges.map(charge => {
            const daysOverdue = Math.floor((today.getTime() - new Date(charge.dueDate).getTime()) / (1000 * 60 * 60 * 24));
            return {
                apartmentId: charge.apartmentId,
                apartmentNumber: charge.apartment?.apartmentNumber,
                staircase: charge.apartment?.staircase,
                floor: charge.apartment?.floor,
                ownerName: charge.apartment?.owner ?
                    `${charge.apartment.owner.firstName} ${charge.apartment.owner.lastName}` : null,
                amountDue: charge.totalAmount,
                amountPaid: charge.paidAmount,
                balance: charge.remainingAmount,
                dueDate: charge.dueDate,
                daysOverdue,
                agingBucket: daysOverdue <= 30 ? '30_days' : daysOverdue <= 60 ? '60_days' : daysOverdue <= 90 ? '90_days' : '90_plus_days',
            };
        });
        // Calculate totals by aging bucket
        const agingSummary = {
            '30_days': { count: 0, amount: 0 },
            '60_days': { count: 0, amount: 0 },
            '90_days': { count: 0, amount: 0 },
            '90_plus_days': { count: 0, amount: 0 },
        };
        debtors.forEach(d => {
            agingSummary[d.agingBucket].count++;
            agingSummary[d.agingBucket].amount += d.balance;
        });
        res.json({
            success: true,
            data: {
                debtors,
                summary: agingSummary,
                totalDebtors: debtors.length,
                totalAmount: debtors.reduce((sum, d) => sum + d.balance, 0),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/reports/:associationId/apartment/:apartmentId - Per-Apartment Financial Statement
router.get('/:associationId/apartment/:apartmentId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId, apartmentId } = req.params;
        const apartment = await models_1.Apartment.findOne({
            where: { id: apartmentId, associationId },
        });
        if (!apartment)
            throw new errorHandler_1.NotFoundError('Apartamentul nu a fost găsit');
        // Get all charges for this apartment
        const charges = await models_1.ApartmentCharge.findAll({
            where: { apartmentId },
            order: [['dueDate', 'DESC']],
        });
        // Get all payments for this apartment
        const payments = await models_1.Payment.findAll({
            where: { apartmentId },
            order: [['paymentDate', 'DESC']],
        });
        const totalCharges = charges.reduce((sum, c) => sum + Number(c.totalAmount), 0);
        const totalPaid = charges.reduce((sum, c) => sum + Number(c.paidAmount), 0);
        const currentBalance = charges.reduce((sum, c) => sum + Number(c.remainingAmount), 0);
        res.json({
            success: true,
            data: {
                apartment: {
                    id: apartment.id,
                    apartmentNumber: apartment.apartmentNumber,
                    staircase: apartment.staircase,
                    floor: apartment.floor,
                    surfaceArea: apartment.surfaceArea,
                    sharePercentage: apartment.sharePercentage,
                },
                charges: {
                    total: charges.length,
                    totalAmount: totalCharges,
                    paid: totalPaid,
                    balance: currentBalance,
                },
                payments: {
                    total: payments.length,
                    totalAmount: payments.reduce((sum, p) => sum + Number(p.amount), 0),
                },
                recentCharges: charges.slice(0, 12),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/reports/:associationId/maintenance-summary - Maintenance Request Summary
router.get('/:associationId/maintenance-summary', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { startDate, endDate } = req.query;
        const whereClause = { associationId };
        if (startDate && endDate) {
            whereClause.createdAt = { [sequelize_1.Op.between]: [new Date(startDate), new Date(endDate)] };
        }
        const requests = await models_1.MaintenanceRequest.findAll({ where: whereClause });
        // Group by status
        const byStatus = {};
        const byPriority = {};
        requests.forEach(req => {
            byStatus[req.status] = (byStatus[req.status] || 0) + 1;
            byPriority[req.priority] = (byPriority[req.priority] || 0) + 1;
        });
        // Calculate average resolution time
        const resolvedRequests = requests.filter(r => r.completedAt);
        const avgResolutionDays = resolvedRequests.length > 0
            ? resolvedRequests.reduce((sum, r) => {
                const days = (new Date(r.completedAt).getTime() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24);
                return sum + days;
            }, 0) / resolvedRequests.length
            : 0;
        res.json({
            success: true,
            data: {
                totalRequests: requests.length,
                byStatus,
                byPriority,
                averageResolutionDays: Math.round(avgResolutionDays),
                totalCost: requests.reduce((sum, r) => sum + (Number(r.actualCost) || 0), 0),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/reports/:associationId/meeting-attendance - Meeting Attendance Report
router.get('/:associationId/meeting-attendance', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { year } = req.query;
        const whereClause = { associationId };
        if (year) {
            whereClause.scheduledDate = {
                [sequelize_1.Op.between]: [new Date(Number(year), 0, 1), new Date(Number(year), 11, 31)],
            };
        }
        const meetings = await models_1.Meeting.findAll({
            where: whereClause,
            order: [['scheduledDate', 'DESC']],
        });
        const summary = meetings.map(meeting => ({
            id: meeting.id,
            title: meeting.title,
            type: meeting.type,
            scheduledDate: meeting.scheduledDate,
            totalOwners: meeting.totalOwners,
            presentOwners: meeting.presentOwners,
            quorumMet: meeting.quorumMet,
            status: meeting.status,
            attendanceRate: meeting.totalOwners > 0
                ? Math.round((meeting.presentOwners / meeting.totalOwners) * 100)
                : 0,
        }));
        res.json({
            success: true,
            data: {
                meetings: summary,
                totalMeetings: meetings.length,
                averageAttendance: meetings.length > 0
                    ? Math.round(meetings.reduce((sum, m) => sum + (m.totalOwners > 0 ? (m.presentOwners / m.totalOwners) * 100 : 0), 0) / meetings.length)
                    : 0,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=reports.js.map