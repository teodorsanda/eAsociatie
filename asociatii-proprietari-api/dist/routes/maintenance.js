"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/maintenance/:associationId - Get maintenance requests
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { status, priority, type, category, apartmentId, page = 1, limit = 20 } = req.query;
        let whereClause = { associationId };
        if (status)
            whereClause.status = status;
        if (priority)
            whereClause.priority = priority;
        if (type)
            whereClause.type = type;
        if (category)
            whereClause.category = category;
        if (apartmentId)
            whereClause.apartmentId = apartmentId;
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: requests } = await models_1.MaintenanceRequest.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase', 'floor'] },
                { model: models_1.User, as: 'submittedBy', attributes: ['id', 'firstName', 'lastName'] },
                { model: models_1.User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName'] },
            ],
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']],
        });
        res.json({
            success: true,
            data: requests,
            pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/maintenance/:associationId/:id - Get single maintenance request
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const request = await models_1.MaintenanceRequest.findByPk(id, {
            include: [
                { model: models_1.Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase', 'floor'] },
                { model: models_1.User, as: 'submittedBy', attributes: ['id', 'firstName', 'lastName'] },
                { model: models_1.User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName'] },
            ],
        });
        if (!request)
            throw new errorHandler_1.NotFoundError('Cererea de intervenție nu a fost găsită');
        res.json({ success: true, data: request });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/maintenance/:associationId - Create maintenance request
router.post('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { apartmentId, type, category, title, description, priority = models_1.MaintenancePriority.MEDIUM, location, attachments } = req.body;
        // Validate apartment exists
        const apartment = await models_1.Apartment.findOne({
            where: { id: apartmentId, associationId },
        });
        if (!apartment)
            throw new errorHandler_1.ValidationError('Apartamentul nu a fost găsit');
        const requestNumber = await generateRequestNumber(associationId);
        const request = await models_1.MaintenanceRequest.create({
            associationId,
            apartmentId,
            submittedById: req.user.id,
            type: type || models_1.MaintenanceRequestType.COMMON,
            category: category || models_1.MaintenanceCategory.OTHER,
            title,
            description,
            priority,
            location,
            status: models_1.MaintenanceStatus.SUBMITTED,
            requestNumber,
            attachments: attachments ? JSON.stringify(attachments) : '[]',
        });
        res.status(201).json({
            success: true,
            message: 'Cererea de intervenție a fost trimisă',
            data: request,
        });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/v1/maintenance/:associationId/:id - Update maintenance request (admin)
router.put('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, (0, auth_1.authorize)(models_1.UserRole.PROPERTY_ADMIN, models_1.UserRole.ASSOCIATION_ADMIN), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, assignedToId, vendorId, estimatedCost, actualCost, resolution, resolutionNotes } = req.body;
        const request = await models_1.MaintenanceRequest.findByPk(id);
        if (!request)
            throw new errorHandler_1.NotFoundError('Cererea de intervenție nu a fost găsită');
        const updateData = {};
        if (status)
            updateData.status = status;
        if (assignedToId !== undefined) {
            updateData.assignedToId = assignedToId;
            updateData.assignedAt = new Date();
        }
        if (vendorId !== undefined)
            updateData.vendorId = vendorId;
        if (estimatedCost !== undefined)
            updateData.estimatedCost = estimatedCost;
        if (actualCost !== undefined)
            updateData.actualCost = actualCost;
        if (resolution !== undefined)
            updateData.resolution = resolution;
        if (resolutionNotes !== undefined)
            updateData.resolutionNotes = resolutionNotes;
        if (status && status === models_1.MaintenanceStatus.IN_PROGRESS && request.status !== models_1.MaintenanceStatus.IN_PROGRESS) {
            updateData.startedAt = new Date();
        }
        if (status && status === models_1.MaintenanceStatus.RESOLVED && request.status !== models_1.MaintenanceStatus.RESOLVED) {
            updateData.completedAt = new Date();
        }
        await request.update(updateData);
        res.json({
            success: true,
            message: 'Cererea de intervenție a fost actualizată',
            data: request,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/maintenance/:associationId/:id/confirm - Resident confirms resolution
router.post('/:associationId/:id/confirm', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const request = await models_1.MaintenanceRequest.findByPk(id);
        if (!request)
            throw new errorHandler_1.NotFoundError('Cererea de intervenție nu a fost găsită');
        await request.update({
            status: models_1.MaintenanceStatus.RESOLVED,
            residentConfirmedAt: new Date(),
        });
        res.json({
            success: true,
            message: 'Cererea a fost confirmată ca rezolvată',
            data: request,
        });
    }
    catch (error) {
        next(error);
    }
});
// Helper function
async function generateRequestNumber(associationId) {
    const year = new Date().getFullYear();
    const count = await models_1.MaintenanceRequest.count({ where: { associationId } });
    return `MR-${associationId.substring(0, 4).toUpperCase()}-${year}-${String(count + 1).padStart(5, '0')}`;
}
exports.default = router;
//# sourceMappingURL=maintenance.js.map