import { Router, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import {
  Document,
  DocumentType,
  DocumentAccess,
  UserRole,
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { ValidationError, NotFoundError } from '../middleware/errorHandler';

const router = Router();

// GET /api/v1/documents/:associationId - Get documents
router.get('/:associationId', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { type, folderId, access, page = 1, limit = 20 } = req.query;

    let whereClause: any = { associationId, isArchived: false };
    if (type) whereClause.type = type;
    if (folderId) whereClause.folderId = folderId;
    
    // Filter by access level for non-admin users
    if (req.user!.role === UserRole.TENANT) {
      whereClause.access = DocumentAccess.ALL_RESIDENTS;
    } else if (req.user!.role === UserRole.OWNER) {
      whereClause.access = { [Op.or]: [DocumentAccess.OWNERS_ONLY, DocumentAccess.ALL_RESIDENTS] };
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: documents } = await Document.findAndCountAll({
      where: whereClause,
      include: [
        { model: require('../database/models').User, as: 'uploadedBy', attributes: ['id', 'firstName', 'lastName'] },
      ],
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: documents,
      pagination: { total: count, page: Number(page), limit: Number(limit), totalPages: Math.ceil(count / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/documents/:associationId/folders - Get folder structure
router.get('/:associationId/folders', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;

    const folders = await Document.findAll({
      where: { associationId },
      attributes: ['folderId'],
      group: ['folderId'],
    });

    const folderList = folders.map(d => d.folderId);

    res.json({ success: true, data: folderList });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/documents/:associationId/:id - Get single document
router.get('/:associationId/:id', authenticate, requireAssociation, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const document = await Document.findByPk(id, {
      include: [
        { model: require('../database/models').User, as: 'uploadedBy', attributes: ['id', 'firstName', 'lastName'] },
      ],
    });

    if (!document) throw new NotFoundError('Documentul nu a fost găsit');

    res.json({ success: true, data: document });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/documents/:associationId - Upload document
router.post('/:associationId', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { associationId } = req.params;
    const { name, description, type, folderId, access, fileUrl, fileSize, fileName, mimeType } = req.body;

    const document = await Document.create({
      associationId,
      uploadedById: req.user!.id,
      name,
      description,
      type: type || DocumentType.OTHER,
      folderId: folderId || null,
      access: access || DocumentAccess.OWNERS_ONLY,
      fileUrl,
      fileSize: fileSize || 0,
      fileName: fileName || 'document',
      mimeType: mimeType || 'application/octet-stream',
      version: 1,
      isArchived: false,
      tags: '[]',
    } as any);

    res.status(201).json({
      success: true,
      message: 'Documentul a fost încărcat',
      data: document,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/v1/documents/:associationId/:id - Update document metadata
router.put('/:associationId/:id', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, description, type, folderId, access } = req.body;

    const document = await Document.findByPk(id);
    if (!document) throw new NotFoundError('Documentul nu a fost găsit');

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (type) updateData.type = type;
    if (folderId !== undefined) updateData.folderId = folderId;
    if (access) updateData.access = access;

    await document.update(updateData);

    res.json({
      success: true,
      message: 'Documentul a fost actualizat',
      data: document,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/documents/:associationId/:id - Delete document
router.delete('/:associationId/:id', authenticate, requireAssociation, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const document = await Document.findByPk(id);
    if (!document) throw new NotFoundError('Documentul nu a fost găsit');

    await document.destroy();

    res.json({ success: true, message: 'Documentul a fost șters' });
  } catch (error) {
    next(error);
  }
});

export default router;

// POST /api/v1/documents/:associationId/upload - Upload document
router.post(
  '/:associationId/upload',
  authenticate,
  requireAssociation,
  uploadDocument.single('document'),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { associationId } = req.params;
      const { name, description, type = DocumentType.OTHER, access = DocumentAccess.OWNERS_ONLY, folderId } = req.body;

      if (!req.file) {
        throw new ValidationError('Nu s-a încărcat niciun fișier');
      }

      const documentUrl = getFileUrl(req.file.filename, 'documents');

      const document = await Document.create({
        associationId,
        name: name || req.file.originalname,
        description,
        type,
        access,
        fileUrl: documentUrl,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        uploadedById: req.user!.id,
        folderId: folderId || null,
        isArchived: false,
      });

      res.status(201).json({
        success: true,
        message: 'Document încărcat cu succes',
        data: document,
      });
    } catch (error) {
      next(error);
    }
  }
);
