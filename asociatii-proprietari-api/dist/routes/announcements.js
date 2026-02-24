"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/announcements/:associationId - Get announcements
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { type, target, isPublished, page = 1, limit = 20 } = req.query;
        let whereClause = { associationId };
        if (type)
            whereClause.type = type;
        if (target)
            whereClause.target = target;
        if (isPublished !== undefined)
            whereClause.isPublished = isPublished === 'true';
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: announcements } = await models_1.Announcement.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
            ],
            limit: Number(limit),
            offset,
            order: [['isPinned', 'DESC'], ['publishedAt', 'DESC'], ['createdAt', 'DESC']],
        });
        res.json({
            success: true,
            data: announcements,
            pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/announcements/:associationId/:id
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const announcement = await models_1.Announcement.findByPk(id, {
            include: [{ model: models_1.User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] }],
        });
        if (!announcement)
            throw new errorHandler_1.NotFoundError('Anunțul nu a fost găsit');
        res.json({ success: true, data: announcement });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/announcements/:associationId - Create announcement
router.post('/:associationId', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { title, content, type = models_1.AnnouncementType.GENERAL, target = models_1.AnnouncementTarget.ALL, attachments, isPinned = false, showOnDashboard = true, expiresAt } = req.body;
        const announcement = await models_1.Announcement.create({
            associationId,
            createdById: req.user.id,
            title,
            content,
            type,
            target,
            priority: 'normal',
            attachments: attachments || [],
            isPublished: false,
            isPinned,
            showOnDashboard,
            expiresAt,
        });
        res.status(201).json({ success: true, message: 'Anunțul a fost creat', data: announcement });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/announcements/:associationId/:id/publish - Publish
router.post('/:associationId/:id/publish', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const announcement = await models_1.Announcement.findByPk(id);
        if (!announcement)
            throw new errorHandler_1.NotFoundError('Anunțul nu a fost găsit');
        if (announcement.isPublished)
            throw new errorHandler_1.ValidationError('Anunțul este deja publicat');
        await announcement.update({ isPublished: true, publishedAt: new Date() });
        res.json({ success: true, message: 'Anunțul a fost publicat', data: announcement });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/v1/announcements/:associationId/:id
router.delete('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const announcement = await models_1.Announcement.findByPk(id);
        if (!announcement)
            throw new errorHandler_1.NotFoundError('Anunțul nu a fost găsit');
        await announcement.destroy();
        res.json({ success: true, message: 'Anunțul a fost șters' });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=announcements.js.map