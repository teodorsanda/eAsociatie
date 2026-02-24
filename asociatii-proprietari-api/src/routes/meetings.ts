import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import {
  Meeting,
  MeetingType,
  MeetingStatus,
  UserRole,
  User,
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/meetings/:associationId - Get meetings
router.get('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { status, type, page = 1, limit = 20 } = req.query;

    let whereClause: any = { associationId };
    if (status) whereClause.status = status;
    if (type) whereClause.type = type;

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: meetings } = await Meeting.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
      ],
      limit: Number(limit),
      offset,
      order: [['scheduledDate', 'DESC']],
    });

    res.json({
      success: true,
      data: meetings,
      pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/meetings/:associationId/:id - Get single meeting
router.get('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const meeting = await Meeting.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
      ],
    });

    if (!meeting) throw new NotFoundError('Ședința nu a fost găsită');

    res.json({ success: true, data: meeting });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/meetings/:associationId - Create meeting
router.post('/:associationId', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { title, type = MeetingType.ORDINARY, scheduledDate, scheduledTime, location, onlineMeetingUrl, agenda, description } = req.body;

    const meeting = await Meeting.create({
      associationId,
      createdById: req.user!.id,
      title,
      type,
      status: MeetingStatus.SCHEDULED,
      scheduledDate,
      scheduledTime,
      location,
      onlineMeetingUrl,
      agenda: agenda || [],
      description,
      totalOwners: 0,
      requiredQuorum: 0,
      presentOwners: 0,
      quorumMet: false,
    } as any);

    res.status(201).json({
      success: true,
      message: 'Ședința a fost creată',
      data: meeting,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/meetings/:associationId/:id/publish - Publish meeting
router.post('/:associationId/:id/publish', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const meeting = await Meeting.findByPk(id);
    if (!meeting) throw new NotFoundError('Ședința nu a fost găsită');

    await meeting.update({ publishedAt: new Date() });

    // TODO: Send notifications to owners

    res.json({ success: true, message: 'Ședința a fost publicată', data: meeting });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/meetings/:associationId/:id/start - Start meeting
router.post('/:associationId/:id/start', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { presentOwners } = req.body;

    const meeting = await Meeting.findByPk(id);
    if (!meeting) throw new NotFoundError('Ședința nu a fost găsită');

    // Calculate quorum (50% + 1)
    const requiredQuorum = Math.floor(meeting.totalOwners / 2) + 1;
    const quorumMet = presentOwners >= requiredQuorum;

    await meeting.update({
      status: MeetingStatus.IN_PROGRESS,
      startedAt: new Date(),
      presentOwners,
      requiredQuorum,
      quorumMet,
    });

    res.json({ success: true, message: 'Ședința a început', data: meeting });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/meetings/:associationId/:id/end - End meeting
router.post('/:associationId/:id/end', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { minutes, resolution, votingResults } = req.body;

    const meeting = await Meeting.findByPk(id);
    if (!meeting) throw new NotFoundError('Ședința nu a fost găsită');

    await meeting.update({
      status: MeetingStatus.COMPLETED,
      endedAt: new Date(),
      minutes,
      resolution,
      votingResults: votingResults ? JSON.stringify(votingResults) : undefined,
    });

    res.json({ success: true, message: 'Ședința s-a încheiat', data: meeting });
  } catch (error) {
    next(error);
  }
});

export default router;
