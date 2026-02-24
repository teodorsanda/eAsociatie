"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../database/models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/v1/payments/:associationId - Get payments
router.get('/:associationId', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { apartmentId, status, page = 1, limit = 20 } = req.query;
        let whereClause = { associationId };
        if (apartmentId)
            whereClause.apartmentId = apartmentId;
        if (status)
            whereClause.status = status;
        const offset = (Number(page) - 1) * Number(limit);
        const { count, rows: payments } = await models_1.Payment.findAndCountAll({
            where: whereClause,
            include: [
                { model: models_1.Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase'] },
                { model: models_1.User, as: 'owner', attributes: ['id', 'firstName', 'lastName'] },
            ],
            limit: Number(limit),
            offset,
            order: [['paymentDate', 'DESC']],
        });
        res.json({
            success: true,
            data: payments,
            pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/v1/payments/:associationId/manual - Record manual payment
router.post('/:associationId/manual', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { associationId } = req.params;
        const { apartmentId, chargeId, amount, method, bankReference, paymentDate, notes } = req.body;
        const user = req.user;
        const payment = await models_1.Payment.create({
            associationId,
            apartmentId,
            ownerId: user.id,
            amount,
            currency: 'RON',
            status: models_1.PaymentStatus.COMPLETED,
            source: method === 'bank_transfer' ? models_1.PaymentSource.BANK_TRANSFER : models_1.PaymentSource.CASH,
            method: method || 'cash',
            bankReference,
            principalAmount: amount,
            penaltyAmount: 0,
            advanceAmount: 0,
            paymentDate: paymentDate || new Date(),
            processedAt: new Date(),
            notes,
        });
        if (chargeId) {
            const charge = await models_1.ApartmentCharge.findByPk(chargeId);
            if (charge) {
                const newPaidAmount = Number(charge.paidAmount) + Number(amount);
                const newRemainingAmount = Number(charge.totalAmount) - newPaidAmount;
                await charge.update({
                    paidAmount: newPaidAmount,
                    remainingAmount: newRemainingAmount,
                    status: newRemainingAmount <= 0 ? models_1.ChargeStatus.PAID : models_1.ChargeStatus.PARTIALLY_PAID,
                    paidAt: new Date(),
                });
            }
        }
        res.status(201).json({
            success: true,
            message: 'Plata a fost înregistrată',
            data: payment,
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/v1/payments/:associationId/:id - Get single payment
router.get('/:associationId/:id', auth_1.authenticate, auth_1.requireAssociation, async (req, res, next) => {
    try {
        const { id } = req.params;
        const payment = await models_1.Payment.findByPk(id, {
            include: [
                { model: models_1.Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase'] },
                { model: models_1.User, as: 'owner', attributes: ['id', 'firstName', 'lastName'] },
            ],
        });
        if (!payment)
            throw new errorHandler_1.NotFoundError('Plata nu a fost găsită');
        res.json({ success: true, data: payment });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=payments.js.map