import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { Op } from 'sequelize';
import {
  Association,
  UserAssociation,
  User,
  Apartment,
  Fund,
  ManagementCompany,
  UserRole,
  FundType,
  AccountingType,
  AssociationType
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError, ForbiddenError } from '../middleware/errorHandler';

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

// GET /api/v1/associations - List all associations
router.get(
  '/',
  authenticate,
  async (req: any, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const { page = 1, limit = 20, search, city } = req.query;

      let whereClause: any = {};

      if (user.role === UserRole.PROPERTY_ADMIN) {
        const userAssociations = await UserAssociation.findAll({
          where: { userId: user.id, isActive: true },
        });
        const managementCompanyIds = [...new Set(userAssociations.map((ua: UserAssociation) => ua.managementCompanyId))];
        
        whereClause.managementCompanyId = {
          [Op.in]: managementCompanyIds,
        };
      } else {
        const userAssociations = await UserAssociation.findAll({
          where: { userId: user.id, isActive: true },
        });
        whereClause.id = {
          [Op.in]: userAssociations.map((ua: UserAssociation) => ua.associationId),
        };
      }

      if (search) {
        // Sanitize search input to prevent SQL injection via LIKE wildcards
        const sanitizedSearch = String(search).replace(/[%_]/g, '\\      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { address: { [Op.iLike]: `%${search}%` } },
          { registrationNumber: { [Op.iLike]: `%${search}%` } },
        ];
      }');
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${sanitizedSearch}%` } },
          { address: { [Op.iLike]: `%${sanitizedSearch}%` } },
          { registrationNumber: { [Op.iLike]: `%${sanitizedSearch}%` } },
        ];
      }

      if (city) {
        whereClause.city = { [Op.iLike]: `%${city}%` };
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: associations } = await Association.findAndCountAll({
        where: whereClause,
        include: [
          { model: ManagementCompany, as: 'managementCompany', attributes: ['id', 'name'] },
        ],
        limit: Number(limit),
        offset,
        order: [['name', 'ASC']],
      });

      res.json({
        success: true,
        data: associations,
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

// GET /api/v1/associations/:associationId - Get single association
router.get(
  '/:associationId',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;

      const association = await Association.findByPk(associationId, {
        include: [
          { model: ManagementCompany, as: 'managementCompany', attributes: ['id', 'name', 'email', 'phone'] },
        ],
      });

      if (!association) {
        throw new NotFoundError('Asociația nu a fost găsită');
      }

      const apartmentCount = await Apartment.count({
        where: { associationId, isActive: true },
      });

      const totalResidents = await Apartment.sum('numberOfOccupants', {
        where: { associationId, isActive: true },
      });

      const funds = await Fund.findAll({
        where: { associationId, isActive: true },
        attributes: ['type', 'currentBalance'],
      });

      const fundBalances: Record<string, number> = {};
      funds.forEach(fund => {
        fundBalances[fund.type] = Number(fund.currentBalance);
      });

      res.json({
        success: true,
        data: {
          ...association.toJSON(),
          apartmentCount,
          totalResidents: totalResidents || 0,
          funds: fundBalances,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/v1/associations - Create new association
router.post(
  '/',
  authenticate,
  authorize(UserRole.PROPERTY_ADMIN),
  [
    body('name').notEmpty().trim(),
    body('registrationNumber').notEmpty().trim(),
    body('address').notEmpty().trim(),
    body('city').notEmpty().trim(),
    body('county').notEmpty().trim(),
    body('postalCode').notEmpty().trim(),
    body('buildingNumber').notEmpty().trim(),
    body('staircases').isInt({ min: 1 }),
    body('bankName').notEmpty().trim(),
    body('bankAccount').notEmpty().trim(),
    body('iban').notEmpty().trim(),
    body('presidentName').notEmpty().trim(),
    body('presidentPhone').notEmpty().trim(),
    body('presidentEmail').isEmail(),
    body('administratorName').notEmpty().trim(),
    body('administratorPhone').notEmpty().trim(),
    body('administratorEmail').isEmail(),
  ],
  validateRequest,
  async (req: any, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const {
        name,
        type = AssociationType.OWNERS_ASSOCIATION,
        registrationNumber,
        address,
        city,
        county,
        postalCode,
        buildingNumber,
        staircases,
        bankName,
        bankAccount,
        iban,
        presidentName,
        presidentPhone,
        presidentEmail,
        administratorName,
        administratorPhone,
        administratorEmail,
        accountingType = AccountingType.SIMPLE_ENTRY,
        penaltyGracePeriodDays = 30,
        penaltyDailyRate = 0.002,
        managementCompanyId,
      } = req.body;

      let mCompanyId = managementCompanyId;
      if (!mCompanyId) {
        const userAssoc = await UserAssociation.findOne({
          where: { userId: user.id, isActive: true },
        });
        mCompanyId = userAssoc?.managementCompanyId;
      }

      if (!mCompanyId) {
        throw new ValidationError('Compania de administrare nu a fost găsită');
      }

      const existing = await Association.findOne({
        where: { registrationNumber, managementCompanyId: mCompanyId },
      });

      if (existing) {
        throw new ValidationError('Acest număr de înregistrare există deja');
      }

      const association = await Association.create({
        managementCompanyId: mCompanyId,
        name,
        type,
        registrationNumber,
        address,
        city,
        county,
        postalCode,
        buildingNumber,
        staircases,
        totalApartments: 0,
        totalRegisteredResidents: 0,
        bankName,
        bankAccount,
        iban,
        presidentName,
        presidentPhone,
        presidentEmail,
        administratorName,
        administratorPhone,
        administratorEmail,
        accountingType,
        penaltyGracePeriodDays,
        penaltyDailyRate,
        currency: 'RON',
        isActive: true,
      });

      await Fund.bulkCreate([
        { associationId: association.id, name: 'Fond de Rulment', type: FundType.WORKING_CAPITAL, currentBalance: 0, isActive: true },
        { associationId: association.id, name: 'Fond de Reparații', type: FundType.REPAIRS, currentBalance: 0, isActive: true },
        { associationId: association.id, name: 'Fond de Penalități', type: FundType.PENALTIES, currentBalance: 0, isActive: true },
      ]);

      res.status(201).json({
        success: true,
        message: 'Asociația a fost creată cu succes',
        data: association,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/associations/:associationId/apartments - Get apartments
router.get(
  '/:associationId/apartments',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;
      const { page = 1, limit = 50, staircase, floor } = req.query;

      let whereClause: any = { associationId, isActive: true };

      if (staircase) {
        whereClause.staircase = staircase;
      }

      if (floor) {
        whereClause.floor = floor;
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: apartments } = await Apartment.findAndCountAll({
        where: whereClause,
        include: [
          { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
          { model: User, as: 'tenant', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
        ],
        limit: Number(limit),
        offset,
        order: [
          ['staircase', 'ASC'],
          ['floor', 'ASC'],
          ['apartmentNumber', 'ASC'],
        ],
      });

      res.json({
        success: true,
        data: apartments,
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

// GET /api/v1/associations/:associationId/funds - Get funds
router.get(
  '/:associationId/funds',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;

      const funds = await Fund.findAll({
        where: { associationId, isActive: true },
        order: [['type', 'ASC']],
      });

      const totalBalance = funds.reduce((sum, fund) => sum + Number(fund.currentBalance), 0);

      res.json({
        success: true,
        data: {
          funds,
          totalBalance,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
