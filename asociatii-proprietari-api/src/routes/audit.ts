import { Router, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { AuditLog, AuditAction, AuditResource, User, UserRole } from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/audit - Get audit logs (admin only)
router.get(
  '/',
  authenticate,
  authorize(UserRole.PROPERTY_ADMIN),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const {
        page = 1,
        limit = 50,
        action,
        resource,
        userId,
        associationId,
        startDate,
        endDate,
      } = req.query;

      const whereClause: any = {};

      // Filter by action
      if (action) {
        whereClause.action = action;
      }

      // Filter by resource
      if (resource) {
        whereClause.resource = resource;
      }

      // Filter by user
      if (userId) {
        whereClause.userId = userId;
      }

      // Filter by association
      if (associationId) {
        whereClause.associationId = associationId;
      }

      // Filter by date range
      if (startDate || endDate) {
        whereClause.createdAt = {};
        if (startDate) {
          whereClause.createdAt[Op.gte] = new Date(String(startDate));
        }
        if (endDate) {
          whereClause.createdAt[Op.lte] = new Date(String(endDate));
        }
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: logs } = await AuditLog.findAndCountAll({
        where: whereClause,
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] },
        ],
        limit: Number(limit),
        offset,
        order: [['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: logs,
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

// GET /api/v1/audit/:id - Get single audit log
router.get(
  '/:id',
  authenticate,
  authorize(UserRole.PROPERTY_ADMIN),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const log = await AuditLog.findByPk(id, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] },
        ],
      });

      if (!log) {
        throw new NotFoundError('Înregistrarea de audit nu a fost găsită');
      }

      res.json({
        success: true,
        data: log,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/audit/actions - Get available audit actions
router.get(
  '/meta/actions',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    res.json({
      success: true,
      data: Object.values(AuditAction),
    });
  }
);

// GET /api/v1/audit/resources - Get available audit resources
router.get(
  '/meta/resources',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    res.json({
      success: true,
      data: Object.values(AuditResource),
    });
  }
);

// GET /api/v1/audit/association/:associationId - Get audit logs for association
router.get(
  '/association/:associationId',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;
      const { page = 1, limit = 50, action, resource, startDate, endDate } = req.query;

      const whereClause: any = { associationId };

      if (action) {
        whereClause.action = action;
      }

      if (resource) {
        whereClause.resource = resource;
      }

      if (startDate || endDate) {
        whereClause.createdAt = {};
        if (startDate) {
          whereClause.createdAt[Op.gte] = new Date(String(startDate));
        }
        if (endDate) {
          whereClause.createdAt[Op.lte] = new Date(String(endDate));
        }
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: logs } = await AuditLog.findAndCountAll({
        where: whereClause,
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] },
        ],
        limit: Number(limit),
        offset,
        order: [['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: logs,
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

export default router;
