"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sequelize_1 = require("sequelize");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/documents/:associationId - Get documents
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { type, folderId, access, page = 1, limit = 20 } = req.query;
        let whereClause = { associationId, isArchived: false };
        if (type)
            whereClause.type = type;
        if (folderId)
            whereClause.folderId = folderId;
        // Filter by access level for non-admin users
        if (req.user.role === models_1.UserRole.TENANT) {
            whereClause.access = models_1.DocumentAccess.ALL_RESIDENTS;
        }
        else if (req.user.role === models_1.UserRole.OWNER) {
            whereClause.access = { [sequelize_1.Op.or]: [models_1.DocumentAccess.OWNERS_ONLY, models_1.DocumentAccess.ALL_RESIDENTS] };
        }
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: documents } = await models_1.Document.findAndCountAll({
            where: whereClause,
            include: [
                { model: require('../database/models').User, as: 'uploadedBy', attributes: ['id', 'firstName', 'lastName'] },
            ],
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']],
        });
        res.json({
            success: true,
            data: documents,
            pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/documents/:associationId/folders - Get folder structure
router.get('/:associationId/folders', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const folders = await models_1.Document.findAll({
            where: { associationId },
            attributes: ['folderId'],
            group: ['folderId'],
        });
        const folderList = folders.map(d => d.folderId);
        res.json({ success: true, data: folderList });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/documents/:associationId/:id - Get single document
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const document = await models_1.Document.findByPk(id, {
            include: [
                { model: require('../database/models').User, as: 'uploadedBy', attributes: ['id', 'firstName', 'lastName'] },
            ],
        });
        if (!document)
            throw new errorHandler_1.NotFoundError('Documentul nu a fost găsit');
        res.json({ success: true, data: document });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/documents/:associationId - Upload document
router.post('/:associationId', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { name, description, type, folderId, access, fileUrl, fileSize, fileName, mimeType } = req.body;
        const document = await models_1.Document.create({
            associationId,
            uploadedById: req.user.id,
            name,
            description,
            type: type || models_1.DocumentType.OTHER,
            folderId: folderId || null,
            access: access || models_1.DocumentAccess.OWNERS_ONLY,
            fileUrl,
            fileSize: fileSize || 0,
            fileName: fileName || 'document',
            mimeType: mimeType || 'application/octet-stream',
            version: 1,
            isArchived: false,
            tags: '[]',
        });
        res.status(201).json({
            success: true,
            message: 'Documentul a fost încărcat',
            data: document,
        });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/v1/documents/:associationId/:id - Update document metadata
router.put('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, type, folderId, access } = req.body;
        const document = await models_1.Document.findByPk(id);
        if (!document)
            throw new errorHandler_1.NotFoundError('Documentul nu a fost găsit');
        const updateData = {};
        if (name)
            updateData.name = name;
        if (description !== undefined)
            updateData.description = description;
        if (type)
            updateData.type = type;
        if (folderId !== undefined)
            updateData.folderId = folderId;
        if (access)
            updateData.access = access;
        await document.update(updateData);
        res.json({
            success: true,
            message: 'Documentul a fost actualizat',
            data: document,
        });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/v1/documents/:associationId/:id - Delete document
router.delete('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const document = await models_1.Document.findByPk(id);
        if (!document)
            throw new errorHandler_1.NotFoundError('Documentul nu a fost găsit');
        await document.destroy();
        res.json({ success: true, message: 'Documentul a fost șters' });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=documents.js.map