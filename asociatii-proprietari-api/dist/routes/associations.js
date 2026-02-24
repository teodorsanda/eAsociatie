"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const sequelize_1 = require("sequelize");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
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
// GET /api/v1/associations - List all associations
router.get('/', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = req.user;
        const { page = 1, limit = 20, search, city } = req.query;
        let whereClause = {};
        if (user.role === models_1.UserRole.PROPERTY_ADMIN) {
            const userAssociations = await models_1.UserAssociation.findAll({
                where: { userId: user.id, isActive: true },
            });
            const managementCompanyIds = [...new Set(userAssociations.map((ua) => ua.managementCompanyId))];
            whereClause.managementCompanyId = {
                [sequelize_1.Op.in]: managementCompanyIds,
            };
        }
        else {
            const userAssociations = await models_1.UserAssociation.findAll({
                where: { userId: user.id, isActive: true },
            });
            whereClause.id = {
                [sequelize_1.Op.in]: userAssociations.map((ua) => ua.associationId),
            };
        }
        if (search) {
            whereClause[sequelize_1.Op.or] = [
                { name: { [sequelize_1.Op.iLike]: `%${search}%` } },
                { address: { [sequelize_1.Op.iLike]: `%${search}%` } },
                { registrationNumber: { [sequelize_1.Op.iLike]: `%${search}%` } },
            ];
        }
        if (city) {
            whereClause.city = { [sequelize_1.Op.iLike]: `%${city}%` };
        }
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: associations } = await models_1.Association.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.ManagementCompany, as: 'managementCompany', attributes: ['id', 'name'] },
            ],
            limit: Number(limit),
            offset,
            order: [['name', 'ASC']],
        });
        res.json({
            success: true,
            data: associations,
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
// GET /api/v1/associations/:associationId - Get single association
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const association = await models_1.Association.findByPk(associationId, {
            include: [
                { model: models_1.ManagementCompany, as: 'managementCompany', attributes: ['id', 'name', 'email', 'phone'] },
            ],
        });
        if (!association) {
            throw new errorHandler_1.NotFoundError('Asociația nu a fost găsită');
        }
        const apartmentCount = await models_1.Apartment.count({
            where: { associationId, isActive: true },
        });
        const totalResidents = await models_1.Apartment.sum('numberOfOccupants', {
            where: { associationId, isActive: true },
        });
        const funds = await models_1.Fund.findAll({
            where: { associationId, isActive: true },
            attributes: ['type', 'currentBalance'],
        });
        const fundBalances = {};
        funds.forEach(fund => {
            fundBalances[fund.type] = Number(fund.currentBalance);
        });
        res.json({
            success: true,
            data: {
                ...association.toJSON(),
                apartmentCount,
                totalResidents: totalResidents || 0,
                funds: fundBalances,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/associations - Create new association
router.post('/', auth_1.authenticate, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN), [
    (0, express_validator_1.body)('name').notEmpty().trim(),
    (0, express_validator_1.body)('registrationNumber').notEmpty().trim(),
    (0, express_validator_1.body)('address').notEmpty().trim(),
    (0, express_validator_1.body)('city').notEmpty().trim(),
    (0, express_validator_1.body)('county').notEmpty().trim(),
    (0, express_validator_1.body)('postalCode').notEmpty().trim(),
    (0, express_validator_1.body)('buildingNumber').notEmpty().trim(),
    (0, express_validator_1.body)('staircases').isInt({ min: 1 }),
    (0, express_validator_1.body)('bankName').notEmpty().trim(),
    (0, express_validator_1.body)('bankAccount').notEmpty().trim(),
    (0, express_validator_1.body)('iban').notEmpty().trim(),
    (0, express_validator_1.body)('presidentName').notEmpty().trim(),
    (0, express_validator_1.body)('presidentPhone').notEmpty().trim(),
    (0, express_validator_1.body)('presidentEmail').isEmail(),
    (0, express_validator_1.body)('administratorName').notEmpty().trim(),
    (0, express_validator_1.body)('administratorPhone').notEmpty().trim(),
    (0, express_validator_1.body)('administratorEmail').isEmail(),
], validateRequest, async (req, res, next) => {
    try {
        const user = req.user;
        const { name, type = models_1.AssociationType.OWNERS_ASSOCIATION, registrationNumber, address, city, county, postalCode, buildingNumber, staircases, bankName, bankAccount, iban, presidentName, presidentPhone, presidentEmail, administratorName, administratorPhone, administratorEmail, accountingType = models_1.AccountingType.SIMPLE_ENTRY, penaltyGracePeriodDays = 30, penaltyDailyRate = 0.002, managementCompanyId, } = req.body;
        let mCompanyId = managementCompanyId;
        if (!mCompanyId) {
            const userAssoc = await models_1.UserAssociation.findOne({
                where: { userId: user.id, isActive: true },
            });
            mCompanyId = userAssoc?.managementCompanyId;
        }
        if (!mCompanyId) {
            throw new errorHandler_1.ValidationError('Compania de administrare nu a fost găsită');
        }
        const existing = await models_1.Association.findOne({
            where: { registrationNumber, managementCompanyId: mCompanyId },
        });
        if (existing) {
            throw new errorHandler_1.ValidationError('Acest număr de înregistrare există deja');
        }
        const association = await models_1.Association.create({
            managementCompanyId: mCompanyId,
            name,
            type,
            registrationNumber,
            address,
            city,
            county,
            postalCode,
            buildingNumber,
            staircases,
            totalApartments: 0,
            totalRegisteredResidents: 0,
            bankName,
            bankAccount,
            iban,
            presidentName,
            presidentPhone,
            presidentEmail,
            administratorName,
            administratorPhone,
            administratorEmail,
            accountingType,
            penaltyGracePeriodDays,
            penaltyDailyRate,
            currency: 'RON',
            isActive: true,
        });
        await models_1.Fund.bulkCreate([
            { associationId: association.id, name: 'Fond de Rulment', type: models_1.FundType.WORKING_CAPITAL, currentBalance: 0, isActive: true },
            { associationId: association.id, name: 'Fond de Reparații', type: models_1.FundType.REPAIRS, currentBalance: 0, isActive: true },
            { associationId: association.id, name: 'Fond de Penalități', type: models_1.FundType.PENALTIES, currentBalance: 0, isActive: true },
        ]);
        res.status(201).json({
            success: true,
            message: 'Asociația a fost creată cu succes',
            data: association,
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/associations/:associationId/apartments - Get apartments
router.get('/:associationId/apartments', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { page = 1, limit = 50, staircase, floor } = req.query;
        let whereClause = { associationId, isActive: true };
        if (staircase) {
            whereClause.staircase = staircase;
        }
        if (floor) {
            whereClause.floor = floor;
        }
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: apartments } = await models_1.Apartment.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
                { model: models_1.User, as: 'tenant', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
            ],
            limit: Number(limit),
            offset,
            order: [
                ['staircase', 'ASC'],
                ['floor', 'ASC'],
                ['apartmentNumber', 'ASC'],
            ],
        });
        res.json({
            success: true,
            data: apartments,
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
// GET /api/v1/associations/:associationId/funds - Get funds
router.get('/:associationId/funds', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const funds = await models_1.Fund.findAll({
            where: { associationId, isActive: true },
            order: [['type', 'ASC']],
        });
        const totalBalance = funds.reduce((sum, fund) => sum + Number(fund.currentBalance), 0);
        res.json({
            success: true,
            data: {
                funds,
                totalBalance,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=associations.js.map