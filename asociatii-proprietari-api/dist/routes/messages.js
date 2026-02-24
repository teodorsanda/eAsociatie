"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/messages/:associationId - Get messages
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const user = req.user;
        const { folder = 'inbox', page = 1, limit = 20 } = req.query;
        let whereClause = { associationId };
        if (folder === 'inbox') {
            whereClause.recipientId = user.id;
        }
        else if (folder === 'sent') {
            whereClause.senderId = user.id;
        }
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: messages } = await models_1.Message.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
                { model: models_1.User, as: 'recipient', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
            ],
            limit: Number(limit),
            offset,
            order: [['createdAt', 'DESC']],
        });
        res.json({
            success: true,
            data: messages,
            pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/messages/:associationId/:id - Get single message
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = req.user;
        const message = await models_1.Message.findByPk(id, {
            include: [
                { model: models_1.User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
                { model: models_1.User, as: 'recipient', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
            ],
        });
        if (!message)
            throw new errorHandler_1.NotFoundError('Mesajul nu a fost găsit');
        // Check access
        if (message.senderId !== user.id && message.recipientId !== user.id) {
            throw new errorHandler_1.ValidationError('Nu ai acces la acest mesaj');
        }
        // Mark as read if recipient
        if (message.recipientId === user.id && message.status === models_1.MessageStatus.UNREAD) {
            await message.update({ status: models_1.MessageStatus.READ, readAt: new Date() });
        }
        res.json({ success: true, data: message });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/messages/:associationId - Send message
router.post('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { recipientId, subject, content, type = models_1.MessageType.DIRECT, attachments } = req.body;
        const user = req.user;
        if (!recipientId || !content) {
            throw new errorHandler_1.ValidationError('Destinatarul și conținutul sunt necesare');
        }
        const message = await models_1.Message.create({
            associationId,
            senderId: user.id,
            recipientId,
            type,
            subject,
            content,
            status: models_1.MessageStatus.UNREAD,
            attachments: attachments || [],
        });
        res.status(201).json({
            success: true,
            message: 'Mesajul a fost trimis',
            data: message,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/messages/:associationId/:id/read - Mark as read
router.post('/:associationId/:id/read', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = req.user;
        const message = await models_1.Message.findByPk(id);
        if (!message)
            throw new errorHandler_1.NotFoundError('Mesajul nu a fost găsit');
        if (message.recipientId !== user.id) {
            throw new errorHandler_1.ValidationError('Nu ai acces la acest mesaj');
        }
        await message.update({ status: models_1.MessageStatus.READ, readAt: new Date() });
        res.json({ success: true, message: 'Mesajul a fost marcat ca citit' });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/v1/messages/:associationId/:id - Delete message
router.delete('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = req.user;
        const message = await models_1.Message.findByPk(id);
        if (!message)
            throw new errorHandler_1.NotFoundError('Mesajul nu a fost găsit');
        if (message.senderId !== user.id && message.recipientId !== user.id) {
            throw new errorHandler_1.ValidationError('Nu ai acces la acest mesaj');
        }
        await message.update({ status: models_1.MessageStatus.DELETED });
        res.json({ success: true, message: 'Mesajul a fost șters' });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=messages.js.map