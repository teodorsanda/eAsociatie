import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import {
  MaintenanceRequest,
  MaintenanceStatus,
  MaintenancePriority,
  MaintenanceCategory,
  MaintenanceRequestType,
  UserRole,
  User,
  Apartment,
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/maintenance/:associationId - Get maintenance requests
router.get('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { status, priority, type, category, apartmentId, page = 1, limit = 20 } = req.query;

    let whereClause: any = { associationId };
    if (status) whereClause.status = status;
    if (priority) whereClause.priority = priority;
    if (type) whereClause.type = type;
    if (category) whereClause.category = category;
    if (apartmentId) whereClause.apartmentId = apartmentId;

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: requests } = await MaintenanceRequest.findAndCountAll({
      where: whereClause,
      include: [
        { model: Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase', 'floor'] },
        { model: User, as: 'submittedBy', attributes: ['id', 'firstName', 'lastName'] },
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName'] },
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
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/maintenance/:associationId/:id - Get single maintenance request
router.get('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const request = await MaintenanceRequest.findByPk(id, {
      include: [
        { model: Apartment, as: 'apartment', attributes: ['id', 'apartmentNumber', 'staircase', 'floor'] },
        { model: User, as: 'submittedBy', attributes: ['id', 'firstName', 'lastName'] },
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName'] },
      ],
    });

    if (!request) throw new NotFoundError('Cererea de intervenție nu a fost găsită');

    res.json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/maintenance/:associationId - Create maintenance request
router.post('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { apartmentId, type, category, title, description, priority = MaintenancePriority.MEDIUM, location, attachments } = req.body;

    // Validate apartment exists
    const apartment = await Apartment.findOne({
      where: { id: apartmentId, associationId },
    });
    if (!apartment) throw new ValidationError('Apartamentul nu a fost găsit');

    const requestNumber = await generateRequestNumber(associationId);

    const request = await MaintenanceRequest.create({
      associationId,
      apartmentId,
      submittedById: req.user!.id,
      type: type || MaintenanceRequestType.COMMON,
      category: category || MaintenanceCategory.OTHER,
      title,
      description,
      priority,
      location,
      status: MaintenanceStatus.SUBMITTED,
      requestNumber,
      attachments: attachments ? JSON.stringify(attachments) : '[]',
    } as any);

    res.status(201).json({
      success: true,
      message: 'Cererea de intervenție a fost trimisă',
      data: request,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/v1/maintenance/:associationId/:id - Update maintenance request (admin)
router.put('/:associationId/:id', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, assignedToId, vendorId, estimatedCost, actualCost, resolution, resolutionNotes } = req.body;

    const request = await MaintenanceRequest.findByPk(id);
    if (!request) throw new NotFoundError('Cererea de intervenție nu a fost găsită');

    const updateData: any = {};
    if (status) updateData.status = status;
    if (assignedToId !== undefined) {
      updateData.assignedToId = assignedToId;
      updateData.assignedAt = new Date();
    }
    if (vendorId !== undefined) updateData.vendorId = vendorId;
    if (estimatedCost !== undefined) updateData.estimatedCost = estimatedCost;
    if (actualCost !== undefined) updateData.actualCost = actualCost;
    if (resolution !== undefined) updateData.resolution = resolution;
    if (resolutionNotes !== undefined) updateData.resolutionNotes = resolutionNotes;

    if (status && status === MaintenanceStatus.IN_PROGRESS && request.status !== MaintenanceStatus.IN_PROGRESS) {
      updateData.startedAt = new Date();
    }

    if (status && status === MaintenanceStatus.RESOLVED && request.status !== MaintenanceStatus.RESOLVED) {
      updateData.completedAt = new Date();
    }

    await request.update(updateData);

    res.json({
      success: true,
      message: 'Cererea de intervenție a fost actualizată',
      data: request,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/maintenance/:associationId/:id/confirm - Resident confirms resolution
router.post('/:associationId/:id/confirm', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const request = await MaintenanceRequest.findByPk(id);
    if (!request) throw new NotFoundError('Cererea de intervenție nu a fost găsită');

    await request.update({
      status: MaintenanceStatus.RESOLVED,
      residentConfirmedAt: new Date(),
    });

    res.json({
      success: true,
      message: 'Cererea a fost confirmată ca rezolvată',
      data: request,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/maintenance/:associationId/:id/resolve - Admin resolves maintenance request
router.post('/:associationId/:id/resolve', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { resolution, resolutionNotes, actualCost } = req.body;

    const request = await MaintenanceRequest.findByPk(id);
    if (!request) throw new NotFoundError('Cererea de intervenție nu a fost găsită');

    await request.update({
      status: MaintenanceStatus.RESOLVED,
      resolution,
      resolutionNotes,
      actualCost,
      completedAt: new Date(),
    });

    res.json({
      success: true,
      message: 'Cererea a fost rezolvată',
      data: request,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/maintenance/:associationId/:id/reject - Admin rejects maintenance request
router.post('/:associationId/:id/reject', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const request = await MaintenanceRequest.findByPk(id);
    if (!request) throw new NotFoundError('Cererea de intervenție nu a fost găsită');

    await request.update({
      status: MaintenanceStatus.REJECTED,
      resolutionNotes: reason,
    });

    res.json({
      success: true,
      message: 'Cererea a fost respinsă',
      data: request,
    });
  } catch (error) {
    next(error);
  }
});

// Helper function
async function generateRequestNumber(associationId: string): Promise<string> {
  const year = new Date().getFullYear();
  const count = await MaintenanceRequest.count({ where: { associationId } });
  return `MR-${associationId.substring(0, 4).toUpperCase()}-${year}-${String(count + 1).padStart(5, '0')}`;
}

export default router;
