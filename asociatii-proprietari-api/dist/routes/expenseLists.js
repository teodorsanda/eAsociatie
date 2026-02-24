"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const expenseCalculator_1 = require("../services/expenseCalculator");
const router = (0, express_1.Router)();
// Validation middleware
const validateRequest = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            errors: errors.array(),
        });
        return;
    }
    next();
};
// GET /api/v1/expense-lists/:associationId - Get all expense lists
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { year, month, status, page = 1, limit = 20 } = req.query;
        let whereClause = { associationId };
        if (year)
            whereClause.year = Number(year);
        if (month)
            whereClause.month = Number(month);
        if (status)
            whereClause.status = status;
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: expenseLists } = await models_1.MonthlyExpenseList.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
            ],
            limit: Number(limit),
            offset,
            order: [['year', 'DESC'], ['month', 'DESC']],
        });
        res.json({
            success: true,
            data: expenseLists,
            pagination: {
                total: count,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(count / Number(limit)),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/expense-lists/:associationId/:id - Get single expense list
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const expenseList = await models_1.MonthlyExpenseList.findByPk(id, {
            include: [
                { model: models_1.User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
                { model: models_1.ExpenseLineItem, as: 'lineItems' },
            ],
        });
        if (!expenseList) {
            throw new errorHandler_1.NotFoundError('Lista de întreținere nu a fost găsită');
        }
        const charges = await models_1.ApartmentCharge.findAll({
            where: { expenseListId: id },
            include: [
                { model: models_1.Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase', 'floor'] },
                { model: models_1.User, as: 'owner', attributes: ['id', 'firstName', 'lastName'] },
            ],
        });
        res.json({
            success: true,
            data: { ...expenseList.toJSON(), charges },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/expense-lists/:associationId - Create expense list
router.post('/:associationId', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), [
    (0, express_validator_1.body)('year').isInt({ min: 2020, max: 2100 }),
    (0, express_validator_1.body)('month').isInt({ min: 1, max: 12 }),
    (0, express_validator_1.body)('dueDate').isISO8601(),
    (0, express_validator_1.body)('paymentDeadline').isISO8601(),
], validateRequest, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { year, month, dueDate, paymentDeadline, notes } = req.body;
        const existing = await models_1.MonthlyExpenseList.findOne({
            where: { associationId, year, month },
        });
        if (existing) {
            throw new errorHandler_1.ValidationError('Lista de întreținere pentru această perioadă există deja');
        }
        const expenseList = await models_1.MonthlyExpenseList.create({
            associationId,
            year,
            month,
            dueDate,
            paymentDeadline,
            notes,
            status: models_1.ExpenseListStatus.DRAFT,
            createdById: req.user.id,
            totalCommonExpenses: 0,
            totalIndividualExpenses: 0,
            totalAmount: 0,
        });
        res.status(201).json({
            success: true,
            message: 'Lista de întreținere a fost creată',
            data: expenseList,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/expense-lists/:associationId/:id/items - Add expense item
router.post('/:associationId/:id/items', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), [
    (0, express_validator_1.body)('name').notEmpty().trim(),
    (0, express_validator_1.body)('category').isIn(Object.values(models_1.ExpenseCategory)),
    (0, express_validator_1.body)('allocationType').isIn(Object.values(models_1.ExpenseAllocationType)),
    (0, express_validator_1.body)('totalAmount').isFloat({ min: 0 }),
], validateRequest, async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, category, allocationType, totalAmount, vatPercentage = 0, invoiceNumber, invoiceDate, vendorName, meterId, previousReading, currentReading, } = req.body;
        const expenseList = await models_1.MonthlyExpenseList.findByPk(id);
        if (!expenseList)
            throw new errorHandler_1.NotFoundError('Lista nu a fost găsită');
        if (expenseList.status !== models_1.ExpenseListStatus.DRAFT) {
            throw new errorHandler_1.ValidationError('Lista nu poate fi modificată');
        }
        const vatAmount = totalAmount * (vatPercentage / 100);
        let consumption;
        let unitPrice;
        if (allocationType === models_1.ExpenseAllocationType.METERED_CONSUMPTION && previousReading && currentReading) {
            consumption = currentReading - previousReading;
            unitPrice = consumption > 0 ? (totalAmount - vatAmount) / consumption : 0;
        }
        const expenseItem = await models_1.ExpenseLineItem.create({
            expenseListId: id,
            name,
            description,
            category,
            allocationType,
            totalAmount,
            vatType: vatPercentage > 0 ? models_1.ExpenseVATType.STANDARD : models_1.ExpenseVATType.NONE,
            vatAmount,
            vatPercentage,
            invoiceNumber,
            invoiceDate,
            vendorName,
            meterId,
            previousReading,
            currentReading,
            consumption,
            unitPrice,
            isPublished: false,
        });
        // Recalculate totals
        await recalculateTotals(id);
        res.status(201).json({
            success: true,
            message: 'Cheltuiala a fost adăugată',
            data: expenseItem,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/expense-lists/:associationId/:id/publish - Publish expense list
router.post('/:associationId/:id/publish', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const expenseList = await models_1.MonthlyExpenseList.findByPk(id, {
            include: [{ model: models_1.ExpenseLineItem, as: 'lineItems' }],
        });
        if (!expenseList)
            throw new errorHandler_1.NotFoundError('Lista nu a fost găsită');
        if (expenseList.status !== models_1.ExpenseListStatus.DRAFT) {
            throw new errorHandler_1.ValidationError('Lista nu poate fi publicată');
        }
        const items = expenseList.lineItems || [];
        if (items.length === 0) {
            throw new errorHandler_1.ValidationError('Lista trebuie să conțină cheltuieli');
        }
        // Generate apartment charges
        await (0, expenseCalculator_1.calculateApartmentCharges)(expenseList.id, expenseList.associationId);
        // Publish
        await expenseList.update({
            status: models_1.ExpenseListStatus.PUBLISHED,
            publishedAt: new Date(),
        });
        await models_1.ExpenseLineItem.update({ isPublished: true }, { where: { expenseListId: id } });
        const apartmentCount = await models_1.Apartment.count({
            where: { associationId: expenseList.associationId, isActive: true },
        });
        const association = await models_1.Association.findByPk(expenseList.associationId);
        if (association)
            await association.update({ totalApartments: apartmentCount });
        res.json({
            success: true,
            message: 'Lista de întreținere a fost publicată',
            data: expenseList,
        });
    }
    catch (error) {
        next(error);
    }
});
async function recalculateTotals(expenseListId) {
    const items = await models_1.ExpenseLineItem.findAll({ where: { expenseListId } });
    let totalCommon = 0;
    let totalIndividual = 0;
    for (const item of items) {
        if (item.allocationType === models_1.ExpenseAllocationType.SHARE_PERCENTAGE) {
            totalCommon += Number(item.totalAmount);
        }
        else {
            totalIndividual += Number(item.totalAmount);
        }
    }
    await models_1.MonthlyExpenseList.update({ totalCommonExpenses: totalCommon, totalIndividualExpenses: totalIndividual, totalAmount: totalCommon + totalIndividual }, { where: { id: expenseListId } });
}
exports.default = router;
//# sourceMappingURL=expenseLists.js.map