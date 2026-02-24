"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/meetings/:associationId - Get meetings
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { status, type, page = 1, limit = 20 } = req.query;
        let whereClause = { associationId };
        if (status)
            whereClause.status = status;
        if (type)
            whereClause.type = type;
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: meetings } = await models_1.Meeting.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
            ],
            limit: Number(limit),
            offset,
            order: [['scheduledDate', 'DESC']],
        });
        res.json({
            success: true,
            data: meetings,
            pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/meetings/:associationId/:id - Get single meeting
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const meeting = await models_1.Meeting.findByPk(id, {
            include: [
                { model: models_1.User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
            ],
        });
        if (!meeting)
            throw new errorHandler_1.NotFoundError('Ședința nu a fost găsită');
        res.json({ success: true, data: meeting });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/meetings/:associationId - Create meeting
router.post('/:associationId', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { title, type = models_1.MeetingType.ORDINARY, scheduledDate, scheduledTime, location, onlineMeetingUrl, agenda, description } = req.body;
        const meeting = await models_1.Meeting.create({
            associationId,
            createdById: req.user.id,
            title,
            type,
            status: models_1.MeetingStatus.SCHEDULED,
            scheduledDate,
            scheduledTime,
            location,
            onlineMeetingUrl,
            agenda: agenda || [],
            description,
            totalOwners: 0,
            requiredQuorum: 0,
            presentOwners: 0,
            quorumMet: false,
        });
        res.status(201).json({
            success: true,
            message: 'Ședința a fost creată',
            data: meeting,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/meetings/:associationId/:id/publish - Publish meeting
router.post('/:associationId/:id/publish', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const meeting = await models_1.Meeting.findByPk(id);
        if (!meeting)
            throw new errorHandler_1.NotFoundError('Ședința nu a fost găsită');
        await meeting.update({ publishedAt: new Date() });
        // TODO: Send notifications to owners
        res.json({ success: true, message: 'Ședința a fost publicată', data: meeting });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/meetings/:associationId/:id/start - Start meeting
router.post('/:associationId/:id/start', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { presentOwners } = req.body;
        const meeting = await models_1.Meeting.findByPk(id);
        if (!meeting)
            throw new errorHandler_1.NotFoundError('Ședința nu a fost găsită');
        // Calculate quorum (50% + 1)
        const requiredQuorum = Math.floor(meeting.totalOwners / 2) + 1;
        const quorumMet = presentOwners >= requiredQuorum;
        await meeting.update({
            status: models_1.MeetingStatus.IN_PROGRESS,
            startedAt: new Date(),
            presentOwners,
            requiredQuorum,
            quorumMet,
        });
        res.json({ success: true, message: 'Ședința a început', data: meeting });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/meetings/:associationId/:id/end - End meeting
router.post('/:associationId/:id/end', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { minutes, resolution, votingResults } = req.body;
        const meeting = await models_1.Meeting.findByPk(id);
        if (!meeting)
            throw new errorHandler_1.NotFoundError('Ședința nu a fost găsită');
        await meeting.update({
            status: models_1.MeetingStatus.COMPLETED,
            endedAt: new Date(),
            minutes,
            resolution,
            votingResults: votingResults ? JSON.stringify(votingResults) : undefined,
        });
        res.json({ success: true, message: 'Ședința s-a încheiat', data: meeting });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=meetings.js.map