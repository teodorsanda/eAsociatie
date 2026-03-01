import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import {
  Announcement,
  AnnouncementType,
  AnnouncementTarget,
  UserRole,
  User,
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/announcements/:associationId - Get announcements
router.get(
  '/:associationId',
  authenticate,
  requireAssociation,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;
      const { type, target, isPublished, page = 1, limit = 20 } = req.query;

      let whereClause: any = { associationId };
      if (type) whereClause.type = type;
      if (target) whereClause.target = target;
      if (isPublished !== undefined) whereClause.isPublished = isPublished === 'true';

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: announcements } = await Announcement.findAndCountAll({
        where: whereClause,
        include: [
          { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
        ],
        limit: Number(limit),
        offset,
        order: [['isPinned', 'DESC'], ['publishedAt', 'DESC'], ['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: announcements,
        pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/announcements/:associationId/:id
router.get('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] }],
    });
    if (!announcement) throw new NotFoundError('Anunțul nu a fost găsit');
    res.json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/announcements/:associationId - Create announcement
router.post('/:associationId', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { title, content, type = AnnouncementType.GENERAL, target = AnnouncementTarget.ALL, attachments, isPinned = false, showOnDashboard = true, expiresAt } = req.body;

    const announcement = await Announcement.create({
      associationId,
      createdById: req.user!.id,
      title,
      content,
      type,
      target,
      priority: 'normal' as any,
      attachments: attachments || [],
      isPublished: false,
      isPinned,
      showOnDashboard,
      expiresAt,
    });

    res.status(201).json({ success: true, message: 'Anunțul a fost creat', data: announcement });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/announcements/:associationId/:id/publish - Publish
router.post('/:associationId/:id/publish', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id);
    if (!announcement) throw new NotFoundError('Anunțul nu a fost găsit');
    if (announcement.isPublished) throw new ValidationError('Anunțul este deja publicat');

    await announcement.update({ isPublished: true, publishedAt: new Date() });
    res.json({ success: true, message: 'Anunțul a fost publicat', data: announcement });
  } catch (error) {
    next(error);
  }
});

// PUT /api/v1/announcements/:associationId/:id - Edit announcement (Admin only)
router.put('/:associationId/:id', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { title, content, type, target, priority, attachments, isPinned, showOnDashboard, expiresAt } = req.body;
    
    const announcement = await Announcement.findByPk(id);
    if (!announcement) throw new NotFoundError('Anunțul nu a fost găsit');

    // Update the announcement
    await announcement.update({
      ...(title && { title }),
      ...(content && { content }),
      ...(type && { type }),
      ...(target && { target }),
      ...(priority && { priority }),
      ...(attachments && { attachments }),
      ...(isPinned !== undefined && { isPinned }),
      ...(showOnDashboard !== undefined && { showOnDashboard }),
      ...(expiresAt !== undefined && { expiresAt }),
    });

    res.json({ success: true, message: 'Anunțul a fost actualizat', data: announcement });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/announcements/:associationId/:id/unpublish - Unpublish announcement
router.patch('/:associationId/:id/unpublish', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id);
    if (!announcement) throw new NotFoundError('Anunțul nu a fost găsit');
    if (!announcement.isPublished) throw new ValidationError('Anunțul nu este publicat');

    await announcement.update({ isPublished: false });
    res.json({ success: true, message: 'Anunțul a fost retras', data: announcement });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/announcements/:associationId/:id
router.delete('/:associationId/:id', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id);
    if (!announcement) throw new NotFoundError('Anunțul nu a fost găsit');
    await announcement.destroy();
    res.json({ success: true, message: 'Anunțul a fost șters' });
  } catch (error) {
    next(error);
  }
});

export default router;
