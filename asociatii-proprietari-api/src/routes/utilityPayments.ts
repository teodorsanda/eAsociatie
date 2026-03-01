import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { 
  UtilityPayment, 
  UtilityType, 
  UtilityPaymentStatus,
  Apartment,
  User,
  Association,
  UserAssociation
} from '../database/models';
import { Op } from 'sequelize';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * GET /api/v1/utility-payments
 * Get all utility payments for user's associations
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { 
      apartmentId, 
      utilityType, 
      status, 
      startDate, 
      endDate,
      page = 1, 
      limit = 20 
    } = req.query;

    // Get user's associations
    const userAssociations = await UserAssociation.findAll({
      where: { userId: user.id },
      attributes: ['associationId'],
    });
    const associationIds = userAssociations.map(ua => ua.associationId);

    const whereClause: any = {
      associationId: { [Op.in]: associationIds },
    };

    if (apartmentId) {
      whereClause.apartmentId = apartmentId;
    }

    if (utilityType) {
      whereClause.utilityType = utilityType;
    }

    if (status) {
      whereClause.status = status;
    }

    if (startDate || endDate) {
      whereClause.billingPeriodStart = {};
      if (startDate) {
        whereClause.billingPeriodStart[Op.gte] = startDate;
      }
      if (endDate) {
        whereClause.billingPeriodEnd = {};
        whereClause.billingPeriodEnd[Op.lte] = endDate;
      }
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await UtilityPayment.findAndCountAll({
      where: whereClause,
      include: [
        { model: Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase'] },
        { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'email'] },
      ],
      order: [['dueDate', 'DESC']],
      limit: Number(limit),
      offset,
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(count / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/utility-payments/:id
 * Get single utility payment
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const payment = await UtilityPayment.findByPk(id, {
      include: [
        { model: Apartment, as: 'apartment' },
        { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'tenant', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Association, as: 'association' },
      ],
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Utility payment not found',
      });
    }

    // Check access
    const userAssociation = await UserAssociation.findOne({
      where: {
        userId: user.id,
        associationId: payment.associationId,
      },
    });

    if (!userAssociation) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    res.json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/utility-payments
 * Create a new utility payment (Admin only)
 */
router.post(
  '/',
  authorize(['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN']),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      const {
        associationId,
        apartmentId,
        utilityType,
        billingPeriodStart,
        billingPeriodEnd,
        previousReading,
        currentReading,
        consumption,
        meterId,
        amount,
        dueDate,
        paymentDeadline,
        notes,
        isFractionalPayment,
        totalInstallments,
      } = req.body;

      // Verify user has access to this association
      const userAssociation = await UserAssociation.findOne({
        where: {
          userId: user.id,
          associationId,
          role: { [Op.in]: ['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN'] },
        },
      });

      if (!userAssociation) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this association',
        });
      }

      // Get apartment owner
      const apartment = await Apartment.findByPk(apartmentId);
      if (!apartment) {
        return res.status(404).json({
          success: false,
          message: 'Apartment not found',
        });
      }

      // Calculate consumption if readings provided
      let calculatedConsumption = consumption;
      if (previousReading && currentReading && !consumption) {
        calculatedConsumption = Number(currentReading) - Number(previousReading);
      }

      // Calculate installment amount if fractional
      let installmentAmount = null;
      if (isFractionalPayment && totalInstallments && amount) {
        installmentAmount = Number(amount) / Number(totalInstallments);
      }

      const utilityPayment = await UtilityPayment.create({
        associationId,
        apartmentId,
        ownerId: apartment.ownerId || user.id,
        tenantId: apartment.tenantId,
        utilityType,
        billingPeriodStart,
        billingPeriodEnd,
        previousReading,
        currentReading,
        consumption: calculatedConsumption,
        meterId,
        amount,
        currency: 'RON',
        status: UtilityPaymentStatus.PENDING,
        dueDate,
        paymentDeadline,
        paidAmount: 0,
        isFractionalPayment: isFractionalPayment || false,
        totalInstallments: isFractionalPayment ? totalInstallments : null,
        currentInstallment: isFractionalPayment ? 1 : null,
        installmentAmount,
        notes,
        createdById: user.id,
      });

      res.status(201).json({
        success: true,
        data: utilityPayment,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/v1/utility-payments/:id
 * Update a utility payment (Admin only)
 */
router.put(
  '/:id',
  authorize(['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN']),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const user = (req as any).user;
      const updateData = req.body;

      const utilityPayment = await UtilityPayment.findByPk(id);

      if (!utilityPayment) {
        return res.status(404).json({
          success: false,
          message: 'Utility payment not found',
        });
      }

      // Verify admin access
      const userAssociation = await UserAssociation.findOne({
        where: {
          userId: user.id,
          associationId: utilityPayment.associationId,
          role: { [Op.in]: ['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN'] },
        },
      });

      if (!userAssociation) {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }

      // If updating amount, recalculate installment amount
      if (updateData.amount && utilityPayment.isFractionalPayment) {
        updateData.installmentAmount = Number(updateData.amount) / utilityPayment.totalInstallments;
      }

      await utilityPayment.update(updateData);

      res.json({
        success: true,
        data: utilityPayment,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /api/v1/utility-payments/:id/pay
 * Record a payment (Admin or Owner)
 */
router.patch('/:id/pay', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const { amount, paymentMethod, paymentReference } = req.body;

    const utilityPayment = await UtilityPayment.findByPk(id, {
      include: [
        { model: Apartment, as: 'apartment' },
      ],
    });

    if (!utilityPayment) {
      return res.status(404).json({
        success: false,
        message: 'Utility payment not found',
      });
    }

    // Check if user is admin or owner
    const userAssociation = await UserAssociation.findOne({
      where: {
        userId: user.id,
        associationId: utilityPayment.associationId,
      },
    });

    const isAdmin = userAssociation && ['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN'].includes(userAssociation.role);
    const isOwner = utilityPayment.ownerId === user.id;
    const isTenant = utilityPayment.tenantId === user.id;

    if (!isAdmin && !isOwner && !isTenant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Calculate new paid amount
    const newPaidAmount = Number(utilityPayment.paidAmount) + Number(amount);
    let newStatus = utilityPayment.status;
    let currentInstallment = utilityPayment.currentInstallment;

    if (newPaidAmount >= Number(utilityPayment.amount)) {
      newStatus = UtilityPaymentStatus.PAID;
    } else if (newPaidAmount > 0) {
      newStatus = UtilityPaymentStatus.PARTIALLY_PAID;
    }

    // Handle fractional payment progression
    if (utilityPayment.isFractionalPayment && currentInstallment) {
      if (newPaidAmount >= (currentInstallment * Number(utilityPayment.installmentAmount))) {
        currentInstallment = currentInstallment + 1;
        
        if (currentInstallment > (utilityPayment.totalInstallments || 1)) {
          newStatus = UtilityPaymentStatus.PAID;
        } else {
          newStatus = UtilityPaymentStatus.PARTIALLY_PAID;
        }
      }
    }

    await utilityPayment.update({
      paidAmount: newPaidAmount,
      status: newStatus,
      currentInstallment: currentInstallment || 1,
      paidAt: new Date(),
      paymentMethod,
      paymentReference,
    });

    res.json({
      success: true,
      data: utilityPayment,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/utility-payments/bulk
 * Create bulk utility payments for all apartments (Admin only)
 */
router.post(
  '/bulk',
  authorize(['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN']),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      const {
        associationId,
        utilityType,
        billingPeriodStart,
        billingPeriodEnd,
        amountPerApartment,
        dueDate,
        paymentDeadline,
        notes,
        isFractionalPayment,
        totalInstallments,
      } = req.body;

      // Verify admin access
      const userAssociation = await UserAssociation.findOne({
        where: {
          userId: user.id,
          associationId,
          role: { [Op.in]: ['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN'] },
        },
      });

      if (!userAssociation) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this association',
        });
      }

      // Get all apartments in the association
      const apartments = await Apartment.findAll({
        where: { associationId, isActive: true },
      });

      if (apartments.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No active apartments found in this association',
        });
      }

      // Calculate installment amount if fractional
      let installmentAmount = null;
      if (isFractionalPayment && totalInstallments && amountPerApartment) {
        installmentAmount = Number(amountPerApartment) / Number(totalInstallments);
      }

      // Create utility payments for all apartments
      const utilityPayments = await Promise.all(
        apartments.map(apartment =>
          UtilityPayment.create({
            associationId,
            apartmentId: apartment.id,
            ownerId: apartment.ownerId || user.id,
            tenantId: apartment.tenantId,
            utilityType,
            billingPeriodStart,
            billingPeriodEnd,
            amount: amountPerApartment,
            currency: 'RON',
            status: UtilityPaymentStatus.PENDING,
            dueDate,
            paymentDeadline,
            paidAmount: 0,
            isFractionalPayment: isFractionalPayment || false,
            totalInstallments: isFractionalPayment ? totalInstallments : null,
            currentInstallment: isFractionalPayment ? 1 : null,
            installmentAmount,
            notes,
            createdById: user.id,
          })
        )
      );

      res.status(201).json({
        success: true,
        message: `Created ${utilityPayments.length} utility payments`,
        data: utilityPayments,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/v1/utility-payments/:id
 * Delete a utility payment (Admin only)
 */
router.delete(
  '/:id',
  authorize(['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN']),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const user = (req as any).user;

      const utilityPayment = await UtilityPayment.findByPk(id);

      if (!utilityPayment) {
        return res.status(404).json({
          success: false,
          message: 'Utility payment not found',
        });
      }

      // Verify admin access
      const userAssociation = await UserAssociation.findOne({
        where: {
          userId: user.id,
          associationId: utilityPayment.associationId,
          role: { [Op.in]: ['PROPERTY_ADMIN', 'ASSOCIATION_ADMIN'] },
        },
      });

      if (!userAssociation) {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }

      // Only allow deletion of pending payments
      if (utilityPayment.status !== UtilityPaymentStatus.PENDING) {
        return res.status(400).json({
          success: false,
          message: 'Can only delete pending utility payments',
        });
      }

      await utilityPayment.destroy();

      res.json({
        success: true,
        message: 'Utility payment deleted',
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
