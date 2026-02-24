import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import {
  Message,
  MessageType,
  MessageStatus,
  UserRole,
  User,
} from '../database/models';
import { authenticate, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/messages/:associationId - Get messages
router.get('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const user = req.user!;
    const { folder = 'inbox', page = 1, limit = 20 } = req.query;

    let whereClause: any = { associationId };

    if (folder === 'inbox') {
      whereClause.recipientId = user.id;
    } else if (folder === 'sent') {
      whereClause.senderId = user.id;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: messages } = await Message.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
        { model: User, as: 'recipient', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
      ],
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: messages,
      pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/messages/:associationId/:id - Get single message
router.get('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    const message = await Message.findByPk(id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
        { model: User, as: 'recipient', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
      ],
    });

    if (!message) throw new NotFoundError('Mesajul nu a fost găsit');

    // Check access
    if (message.senderId !== user.id && message.recipientId !== user.id) {
      throw new ValidationError('Nu ai acces la acest mesaj');
    }

    // Mark as read if recipient
    if (message.recipientId === user.id && message.status === MessageStatus.UNREAD) {
      await message.update({ status: MessageStatus.READ, readAt: new Date() });
    }

    res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/messages/:associationId - Send message
router.post('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { recipientId, subject, content, type = MessageType.DIRECT, attachments } = req.body;
    const user = req.user!;

    if (!recipientId || !content) {
      throw new ValidationError('Destinatarul și conținutul sunt necesare');
    }

    const message = await Message.create({
      associationId,
      senderId: user.id,
      recipientId,
      type,
      subject,
      content,
      status: MessageStatus.UNREAD,
      attachments: attachments || [],
    } as any);

    res.status(201).json({
      success: true,
      message: 'Mesajul a fost trimis',
      data: message,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/messages/:associationId/:id/read - Mark as read
router.post('/:associationId/:id/read', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    const message = await Message.findByPk(id);
    if (!message) throw new NotFoundError('Mesajul nu a fost găsit');

    if (message.recipientId !== user.id) {
      throw new ValidationError('Nu ai acces la acest mesaj');
    }

    await message.update({ status: MessageStatus.READ, readAt: new Date() });

    res.json({ success: true, message: 'Mesajul a fost marcat ca citit' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/messages/:associationId/:id - Delete message
router.delete('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    const message = await Message.findByPk(id);
    if (!message) throw new NotFoundError('Mesajul nu a fost găsit');

    if (message.senderId !== user.id && message.recipientId !== user.id) {
      throw new ValidationError('Nu ai acces la acest mesaj');
    }

    await message.update({ status: MessageStatus.DELETED });

    res.json({ success: true, message: 'Mesajul a fost șters' });
  } catch (error) {
    next(error);
  }
});

export default router;
