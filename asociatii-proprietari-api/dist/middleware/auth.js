"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAssociation = exports.authorize = exports.authenticate = exports.verifyToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const models_1 = require("../database/models");
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const generateToken = (user, managementCompanyId) => {
    const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        managementCompanyId: user.role === models_1.UserRole.PROPERTY_ADMIN ? managementCompanyId : undefined,
    };
    const options = {
        expiresIn: '7d',
    };
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, options);
};
exports.generateToken = generateToken;
const verifyToken = (token) => {
    return jsonwebtoken_1.default.verify(token, JWT_SECRET);
};
exports.verifyToken = verifyToken;
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'Token de acces lipsă sau invalid',
            });
            return;
        }
        const token = authHeader.substring(7);
        const payload = (0, exports.verifyToken)(token);
        const user = await models_1.User.findByPk(payload.userId);
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Utilizator negăsit',
            });
            return;
        }
        if (user.status !== models_1.UserStatus.ACTIVE) {
            res.status(403).json({
                success: false,
                message: 'Contul nu este activ',
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            res.status(401).json({
                success: false,
                message: 'Token-ul a expirat',
            });
            return;
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(401).json({
                success: false,
                message: 'Token invalid',
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Eroare la autentificare',
        });
    }
};
exports.authenticate = authenticate;
// Role-based access control
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Nu ești autentificat',
            });
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Nu ai permisiunea necesară',
            });
            return;
        }
        next();
    };
};
exports.authorize = authorize;
// Multi-tenant middleware
const requireAssociation = async (req, res, next) => {
    try {
        const associationId = req.params.associationId;
        const user = req.user;
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Nu ești autentificat',
            });
            return;
        }
        // Property admin can access any association
        if (user.role === models_1.UserRole.PROPERTY_ADMIN) {
            if (associationId) {
                const association = await models_1.Association.findByPk(associationId);
                if (!association) {
                    res.status(404).json({
                        success: false,
                        message: 'Asociație negăsită',
                    });
                    return;
                }
                req.associationId = associationId;
                req.managementCompanyId = association.managementCompanyId;
            }
            next();
            return;
        }
        // For other roles, associationId is required
        if (!associationId) {
            res.status(400).json({
                success: false,
                message: 'ID-ul asociației este necesar',
            });
            return;
        }
        // Check if user has access to this association
        const userAssociation = await models_1.UserAssociation.findOne({
            where: {
                userId: user.id,
                associationId,
                isActive: true,
            },
        });
        if (!userAssociation) {
            res.status(403).json({
                success: false,
                message: 'Nu ai acces la această asociație',
            });
            return;
        }
        req.userAssociation = userAssociation;
        req.associationId = associationId;
        req.managementCompanyId = userAssociation.managementCompanyId;
        next();
    }
    catch (error) {
        console.error('Error in requireAssociation middleware:', error);
        res.status(500).json({
            success: false,
            message: 'Eroare la verificarea accesului',
        });
    }
};
exports.requireAssociation = requireAssociation;
exports.default = {
    generateToken: exports.generateToken,
    verifyToken: exports.verifyToken,
    authenticate: exports.authenticate,
    authorize: exports.authorize,
    requireAssociation: exports.requireAssociation,
};
//# sourceMappingURL=auth.js.map