import { Router, Response, NextFunction } from 'express';
import { 
  Apartment, 
  User, 
  Association, 
  UserAssociation,
  UserRole 
} from '../database/models';
import { authenticate, authorize, requireAssociation, AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError, ValidationError } from '../middleware/errorHandler';
import { Op } from 'sequelize';

const router = Router();

// GET /api/v1/apartments/:apartmentId - Get single apartment
router.get('/:apartmentId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { apartmentId } = req.params;
    const apartment = await Apartment.findByPk(apartmentId, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
        { model: User, as: 'tenant', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
        { model: Association, as: 'association', attributes: ['id', 'name'] },
      ],
    });

    if (!apartment) {
      return res.status(404).json({
        success: false,
        message: 'Apartamentul nu a fost găsit',
      });
    }

    res.json({
      success: true,
      data: apartment,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/v1/apartments/:apartmentId - Update apartment (Admin only - full edit)
router.put('/:apartmentId', authenticate, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { apartmentId } = req.params;
    const user = (req as any).user;
    const updateData = req.body;

    const apartment = await Apartment.findByPk(apartmentId);

    if (!apartment) {
      throw new NotFoundError('Apartamentul nu a fost găsit');
    }

    // Verify admin access to the association
    const userAssociation = await UserAssociation.findOne({
      where: {
        userId: user.id,
        associationId: apartment.associationId,
        role: { [Op.in]: [UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN] },
      },
    });

    if (!userAssociation) {
      return res.status(403).json({
        success: false,
        message: 'Acces refuzat',
      });
    }

    // Admin can update all fields
    const allowedFields = [
      'apartmentNumber',
      'staircase',
      'floor',
      'surfaceArea',
      'sharePercentage',
      'numberOfOccupants',
      'waterMeterId',
      'heatingMeterId',
      'gasMeterId',
      'electricityMeterId',
      'ownerId',
      'tenantId',
      'intercomCode',
      'mailboxNumber',
      'floorLevel',
      'totalRooms',
      'hasBalcony',
      'hasParkingSpace',
      'parkingSpaceNumber',
      'isActive',
      'notes',
    ];

    const filteredData: any = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        filteredData[field] = updateData[field];
      }
    }

    await apartment.update(filteredData);

    res.json({
      success: true,
      message: 'Apartamentul a fost actualizat',
      data: apartment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/apartments/:apartmentId/owner - Assign owner to apartment
router.patch('/:apartmentId/owner', authenticate, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { apartmentId } = req.params;
    const { ownerId } = req.body;

    const apartment = await Apartment.findByPk(apartmentId);

    if (!apartment) {
      throw new NotFoundError('Apartamentul nu a fost găsit');
    }

    // Verify owner exists
    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner) {
        throw new ValidationError('Utilizatorul nu a fost găsit');
      }
    }

    await apartment.update({ ownerId });

    res.json({
      success: true,
      message: 'Proprietarul a fost atribuit',
      data: apartment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/apartments/:apartmentId/tenant - Assign tenant to apartment
router.patch('/:apartmentId/tenant', authenticate, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { apartmentId } = req.params;
    const { tenantId } = req.body;

    const apartment = await Apartment.findByPk(apartmentId);

    if (!apartment) {
      throw new NotFoundError('Apartamentul nu a fost găsit');
    }

    // Verify tenant exists
    if (tenantId) {
      const tenant = await User.findByPk(tenantId);
      if (!tenant) {
        throw new ValidationError('Utilizatorul nu a fost găsit');
      }
    }

    await apartment.update({ tenantId });

    res.json({
      success: true,
      message: 'Chiriasul a fost atribuit',
      data: apartment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/apartments/:apartmentId/meters - Update meter IDs
router.patch('/:apartmentId/meters', authenticate, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { apartmentId } = req.params;
    const { waterMeterId, heatingMeterId, gasMeterId, electricityMeterId } = req.body;

    const apartment = await Apartment.findByPk(apartmentId);

    if (!apartment) {
      throw new NotFoundError('Apartamentul nu a fost găsit');
    }

    await apartment.update({
      ...(waterMeterId !== undefined && { waterMeterId }),
      ...(heatingMeterId !== undefined && { heatingMeterId }),
      ...(gasMeterId !== undefined && { gasMeterId }),
      ...(electricityMeterId !== undefined && { electricityMeterId }),
    });

    res.json({
      success: true,
      message: ' contoarele au fost actualizate',
      data: apartment,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/apartments/:apartmentId - Delete apartment (soft delete)
router.delete('/:apartmentId', authenticate, authorize(UserRole.PROPERTY_ADMIN, UserRole.ASSOCIATION_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { apartmentId } = req.params;

    const apartment = await Apartment.findByPk(apartmentId);

    if (!apartment) {
      throw new NotFoundError('Apartamentul nu a fost găsit');
    }

    // Soft delete - just mark as inactive
    await apartment.update({ isActive: false });

    res.json({
      success: true,
      message: 'Apartamentul a fost șters',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
