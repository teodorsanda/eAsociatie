import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { Op } from 'sequelize';
import {
  MonthlyExpenseList,
  ExpenseListStatus,
  ExpenseLineItem,
  Apartment,
  ApartmentCharge,
  User,
  Fund,
  FundType,
  UserRole,
  Association,
  ExpenseAllocationType,
  ExpenseCategory,
  ExpenseVATType,
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';
import { calculateApartmentCharges } from '../services/expenseCalculator';

const router = Router();

// Validation middleware
const validateRequest = (req: any, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      errors: errors.array(),
    });
    return;
  }
  next();
};

// GET /api/v1/expense-lists/:associationId - Get all expense lists
router.get(
  '/:associationId',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;
      const { year, month, status, page = 1, limit = 20 } = req.query;

      let whereClause: any = { associationId };

      if (year) whereClause.year = Number(year);
      if (month) whereClause.month = Number(month);
      if (status) whereClause.status = status;

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: expenseLists } = await MonthlyExpenseList.findAndCountAll({
        where: whereClause,
        include: [
          { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
        ],
        limit: Number(limit),
        offset,
        order: [['year', 'DESC'], ['month', 'DESC']],
      });

      res.json({
        success: true,
        data: expenseLists,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/expense-lists/:associationId/:id - Get single expense list
router.get(
  '/:associationId/:id',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const expenseList = await MonthlyExpenseList.findByPk(id, {
        include: [
          { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
          { model: ExpenseLineItem, as: 'lineItems' },
        ],
      });

      if (!expenseList) {
        throw new NotFoundError('Lista de întreținere nu a fost găsită');
      }

      const charges = await ApartmentCharge.findAll({
        where: { expenseListId: id },
        include: [
          { model: Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase', 'floor'] },
          { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName'] },
        ],
      });

      res.json({
        success: true,
        data: { ...expenseList.toJSON(), charges },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/v1/expense-lists/:associationId - Create expense list
router.post(
  '/:associationId',
  authenticate,
  requireAssociation,
  authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN),
  [
    body('year').isInt({ min: 2020, max: 2100 }),
    body('month').isInt({ min: 1, max: 12 }),
    body('dueDate').isISO8601(),
    body('paymentDeadline').isISO8601(),
  ],
  validateRequest,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;
      const { year, month, dueDate, paymentDeadline, notes } = req.body;

      const existing = await MonthlyExpenseList.findOne({
        where: { associationId, year, month },
      });

      if (existing) {
        throw new ValidationError('Lista de întreținere pentru această perioadă există deja');
      }

      const expenseList = await MonthlyExpenseList.create({
        associationId,
        year,
        month,
        dueDate,
        paymentDeadline,
        notes,
        status: ExpenseListStatus.DRAFT,
        createdById: req.user!.id,
        totalCommonExpenses: 0,
        totalIndividualExpenses: 0,
        totalAmount: 0,
      });

      res.status(201).json({
        success: true,
        message: 'Lista de întreținere a fost creată',
        data: expenseList,
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/v1/expense-lists/:associationId/:id/items - Add expense item
router.post(
  '/:associationId/:id/items',
  authenticate,
  requireAssociation,
  authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN),
  [
    body('name').notEmpty().trim(),
    body('category').isIn(Object.values(ExpenseCategory)),
    body('allocationType').isIn(Object.values(ExpenseAllocationType)),
    body('totalAmount').isFloat({ min: 0 }),
  ],
  validateRequest,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { 
        name, description, category, allocationType, totalAmount,
        vatPercentage = 0, invoiceNumber, invoiceDate, vendorName,
        meterId, previousReading, currentReading,
      } = req.body;

      const expenseList = await MonthlyExpenseList.findByPk(id);
      if (!expenseList) throw new NotFoundError('Lista nu a fost găsită');
      if (expenseList.status !== ExpenseListStatus.DRAFT) {
        throw new ValidationError('Lista nu poate fi modificată');
      }

      const vatAmount = totalAmount * (vatPercentage / 100);
      let consumption: number | undefined;
      let unitPrice: number | undefined;
      
      if (allocationType === ExpenseAllocationType.METERED_CONSUMPTION && previousReading && currentReading) {
        consumption = currentReading - previousReading;
        unitPrice = consumption > 0 ? (totalAmount - vatAmount) / consumption : 0;
      }

      const expenseItem = await ExpenseLineItem.create({
        expenseListId: id,
        name,
        description,
        category,
        allocationType,
        totalAmount,
        vatType: vatPercentage > 0 ? ExpenseVATType.STANDARD : ExpenseVATType.NONE,
        vatAmount,
        vatPercentage,
        invoiceNumber,
        invoiceDate,
        vendorName,
        meterId,
        previousReading,
        currentReading,
        consumption,
        unitPrice,
        isPublished: false,
      });

      // Recalculate totals
      await recalculateTotals(id);

      res.status(201).json({
        success: true,
        message: 'Cheltuiala a fost adăugată',
        data: expenseItem,
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/v1/expense-lists/:associationId/:id/publish - Publish expense list
router.post(
  '/:associationId/:id/publish',
  authenticate,
  requireAssociation,
  authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const expenseList = await MonthlyExpenseList.findByPk(id, {
        include: [{ model: ExpenseLineItem, as: 'lineItems' }],
      });

      if (!expenseList) throw new NotFoundError('Lista nu a fost găsită');
      if (expenseList.status !== ExpenseListStatus.DRAFT) {
        throw new ValidationError('Lista nu poate fi publicată');
      }

      const items = (expenseList as any).lineItems || [];
      if (items.length === 0) {
        throw new ValidationError('Lista trebuie să conțină cheltuieli');
      }

      // Generate apartment charges
      await calculateApartmentCharges(expenseList.id, expenseList.associationId);

      // Publish
      await expenseList.update({
        status: ExpenseListStatus.PUBLISHED,
        publishedAt: new Date(),
      });

      await ExpenseLineItem.update(
        { isPublished: true },
        { where: { expenseListId: id } }
      );

      const apartmentCount = await Apartment.count({
        where: { associationId: expenseList.associationId, isActive: true },
      });

      const association = await Association.findByPk(expenseList.associationId);
      if (association) await association.update({ totalApartments: apartmentCount });

      res.json({
        success: true,
        message: 'Lista de întreținere a fost publicată',
        data: expenseList,
      });
    } catch (error) {
      next(error);
    }
  }
);

async function recalculateTotals(expenseListId: string): Promise<void> {
  const items = await ExpenseLineItem.findAll({ where: { expenseListId } });
  
  let totalCommon = 0;
  let totalIndividual = 0;

  for (const item of items) {
    if (item.allocationType === ExpenseAllocationType.SHARE_PERCENTAGE) {
      totalCommon += Number(item.totalAmount);
    } else {
      totalIndividual += Number(item.totalAmount);
    }
  }

  await MonthlyExpenseList.update(
    { totalCommonExpenses: totalCommon, totalIndividualExpenses: totalIndividual, totalAmount: totalCommon + totalIndividual },
    { where: { id: expenseListId } }
  );
}

export default router;
