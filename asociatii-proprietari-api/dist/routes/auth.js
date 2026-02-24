"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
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
// POST /api/v1/auth/register
router.post('/register', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').isLength({ min: 8 }).withMessage('Parola trebuie să aibă cel puțin 8 caractere'),
    (0, express_validator_1.body)('firstName').notEmpty().trim(),
    (0, express_validator_1.body)('lastName').notEmpty().trim(),
    (0, express_validator_1.body)('phone').notEmpty().trim(),
], validateRequest, async (req, res, next) => {
    try {
        const { email, password, firstName, lastName, phone, role = models_1.UserRole.OWNER } = req.body;
        const existingUser = await models_1.User.findOne({ where: { email } });
        if (existingUser) {
            throw new errorHandler_1.ValidationError('Acest email este deja înregistrat');
        }
        const user = await models_1.User.create({
            email,
            password,
            firstName,
            lastName,
            phone,
            role,
            status: models_1.UserStatus.ACTIVE,
            emailVerified: false,
            gdprConsent: false,
        });
        const token = (0, auth_1.generateToken)(user);
        res.status(201).json({
            success: true,
            message: 'Cont creat cu succes',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                },
                token,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/auth/login
router.post('/login', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').notEmpty(),
], validateRequest, async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await models_1.User.findOne({ where: { email } });
        if (!user) {
            throw new errorHandler_1.UnauthorizedError('Email sau parolă incorectă');
        }
        const isValidPassword = await user.validatePassword(password);
        if (!isValidPassword) {
            throw new errorHandler_1.UnauthorizedError('Email sau parolă incorectă');
        }
        if (user.status !== models_1.UserStatus.ACTIVE) {
            throw new errorHandler_1.UnauthorizedError('Contul nu este activ');
        }
        if (user.lockedUntil && user.lockedUntil > new Date()) {
            throw new errorHandler_1.UnauthorizedError('Contul este blocat temporar');
        }
        await user.update({ lastLoginAt: new Date(), failedLoginAttempts: 0 });
        const userAssociations = await models_1.UserAssociation.findAll({
            where: { userId: user.id, isActive: true },
            include: [
                { model: models_1.Association, as: 'association' },
                { model: models_1.ManagementCompany, as: 'managementCompany' },
            ],
        });
        const managementCompanyId = userAssociations[0]?.managementCompanyId;
        const token = (0, auth_1.generateToken)(user, managementCompanyId);
        res.json({
            success: true,
            message: 'Autentificare reușită',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone,
                    role: user.role,
                    avatar: user.avatar,
                    preferredLanguage: user.preferredLanguage,
                },
                associations: userAssociations.map((ua) => ({
                    id: ua.associationId,
                    name: ua.association?.name,
                    role: ua.role,
                    isPrimary: ua.isPrimary,
                    managementCompanyId: ua.managementCompanyId,
                    managementCompanyName: ua.managementCompany?.name,
                })),
                token,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/auth/me
router.get('/me', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = req.user;
        const userAssociations = await models_1.UserAssociation.findAll({
            where: { userId: user.id, isActive: true },
            include: [
                { model: models_1.Association, as: 'association' },
                { model: models_1.ManagementCompany, as: 'managementCompany' },
            ],
        });
        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone,
                    role: user.role,
                    avatar: user.avatar,
                    preferredLanguage: user.preferredLanguage,
                    emailVerified: user.emailVerified,
                    mfaEnabled: user.mfaEnabled,
                },
                associations: userAssociations.map((ua) => ({
                    id: ua.associationId,
                    name: ua.association?.name,
                    role: ua.role,
                    isPrimary: ua.isPrimary,
                    managementCompanyId: ua.managementCompanyId,
                    managementCompanyName: ua.managementCompany?.name,
                })),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/auth/logout
router.post('/logout', auth_1.authenticate, async (req, res, next) => {
    try {
        res.json({
            success: true,
            message: 'Deconectare reușită',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map