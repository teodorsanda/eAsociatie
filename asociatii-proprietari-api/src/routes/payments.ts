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
  UserAssociation,
  UserRole,
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';
import { Op } from 'sequelize';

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

// PUT /api/v1/payments/:associationId/:id - Edit payment (Admin only)
router.put('/:associationId/:id', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updateData = req.body;

    const payment = await Payment.findByPk(id);

    if (!payment) {
      throw new NotFoundError('Plata nu a fost găsită');
    }

    // Verify admin access
    const userAssociation = await UserAssociation.findOne({
      where: {
        userId: user.id,
        associationId: payment.associationId,
        role: { [Op.in]: [UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN] },
      },
    });

    if (!userAssociation) {
      return res.status(403).json({
        success: false,
        message: 'Acces refuzat',
      });
    }

    // Admin can update status and other fields
    const allowedFields = [
      'status',
      'amount',
      'paymentDate',
      'method',
      'source',
      'bankReference',
      'transactionId',
      'principalAmount',
      'penaltyAmount',
      'advanceAmount',
      'notes',
      'receiptNumber',
    ];

    const filteredData: any = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        filteredData[field] = updateData[field];
      }
    }

    // Handle status changes
    if (updateData.status) {
      if (updateData.status === PaymentStatus.COMPLETED) {
        filteredData.processedAt = new Date();
      } else if (updateData.status === PaymentStatus.FAILED) {
        filteredData.failedAt = new Date();
      } else if (updateData.status === PaymentStatus.CANCELLED) {
        filteredData.processedAt = undefined;
      }
    }

    await payment.update(filteredData);

    res.json({
      success: true,
      message: 'Plata a fost actualizată',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/payments/:associationId/:id/status - Update payment status
router.patch('/:associationId/:id/status', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, failureReason } = req.body;

    const payment = await Payment.findByPk(id);

    if (!payment) {
      throw new NotFoundError('Plata nu a fost găsită');
    }

    const updateData: any = { status };

    if (status === PaymentStatus.COMPLETED) {
      updateData.processedAt = new Date();
    } else if (status === PaymentStatus.FAILED) {
      updateData.failedAt = new Date();
      updateData.failureReason = failureReason;
    }

    await payment.update(updateData);

    res.json({
      success: true,
      message: 'Statusul plății a fost actualizat',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
