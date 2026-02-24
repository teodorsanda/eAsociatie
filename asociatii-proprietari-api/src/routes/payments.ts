import { Router, Response, NextFunction } from 'express';
import {
  Payment,
  PaymentStatus,
  PaymentSource,
  ApartmentCharge,
  ChargeStatus,
  Apartment,
  User,
  Association,
} from '../database/models';
import { authenticate, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/payments/:associationId - Get payments
router.get('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { apartmentId, status, page = 1, limit = 20 } = req.query;

    let whereClause: any = { associationId };
    if (apartmentId) whereClause.apartmentId = apartmentId;
    if (status) whereClause.status = status;

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: payments } = await Payment.findAndCountAll({
      where: whereClause,
      include: [
        { model: Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase'] },
        { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName'] },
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
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/payments/:associationId/manual - Record manual payment
router.post('/:associationId/manual', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { apartmentId, chargeId, amount, method, bankReference, paymentDate, notes } = req.body;
    const user = req.user!;

    const payment = await Payment.create({
      associationId,
      apartmentId,
      ownerId: user.id,
      amount,
      currency: 'RON',
      status: PaymentStatus.COMPLETED,
      source: method === 'bank_transfer' ? PaymentSource.BANK_TRANSFER : PaymentSource.CASH,
      method: method || 'cash',
      bankReference,
      principalAmount: amount,
      penaltyAmount: 0,
      advanceAmount: 0,
      paymentDate: paymentDate || new Date(),
      processedAt: new Date(),
      notes,
    } as any);

    if (chargeId) {
      const charge = await ApartmentCharge.findByPk(chargeId);
      if (charge) {
        const newPaidAmount = Number(charge.paidAmount) + Number(amount);
        const newRemainingAmount = Number(charge.totalAmount) - newPaidAmount;
        
        await charge.update({
          paidAmount: newPaidAmount,
          remainingAmount: newRemainingAmount,
          status: newRemainingAmount <= 0 ? ChargeStatus.PAID : ChargeStatus.PARTIALLY_PAID,
          paidAt: new Date(),
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Plata a fost înregistrată',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/payments/:associationId/:id - Get single payment
router.get('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findByPk(id, {
      include: [
        { model: Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase'] },
        { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName'] },
      ],
    });

    if (!payment) throw new NotFoundError('Plata nu a fost găsită');

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

export default router;
