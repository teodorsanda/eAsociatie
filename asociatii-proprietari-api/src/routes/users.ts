import { Router, Response, NextFunction } from 'express';
import { User } from '../database/models';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { uploadAvatar, deleteFile, getFileUrl } from '../services/upload';
import { ValidationError } from '../middleware/errorHandler';

const router = Router();

// PATCH /api/v1/users/avatar - Upload user avatar
router.patch(
  '/avatar',
  authenticate,
  uploadAvatar.single('avatar'),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user!;

      if (!req.file) {
        throw new ValidationError('Nu s-a încărcat niciun fișier');
      }

      // Delete old avatar if exists
      if (user.avatar) {
        const oldAvatarPath = user.avatar.replace('/uploads/', './uploads/');
        deleteFile(oldAvatarPath);
      }

      // Update user avatar
      const avatarUrl = getFileUrl(req.file.filename, 'avatars');
      await user.update({ avatar: avatarUrl });

      res.json({
        success: true,
        message: 'Avatar actualizat cu succes',
        data: {
          avatar: avatarUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/users/profile - Get current user profile
router.get(
  '/profile',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user!;

      res.json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
          preferredLanguage: user.preferredLanguage,
          emailVerified: user.emailVerified,
          mfaEnabled: user.mfaEnabled,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/v1/users/profile - Update current user profile
router.patch(
  '/profile',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user!;
      const { firstName, lastName, phone, preferredLanguage } = req.body;

      const updates: Partial<User> = {};
      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;
      if (phone) updates.phone = phone;
      if (preferredLanguage) updates.preferredLanguage = preferredLanguage;

      await user.update(updates);

      res.json({
        success: true,
        message: 'Profil actualizat cu succes',
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          avatar: user.avatar,
          preferredLanguage: user.preferredLanguage,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/v1/users/avatar - Delete user avatar
router.delete(
  '/avatar',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user!;

      if (user.avatar) {
        const avatarPath = user.avatar.replace('/uploads/', './uploads/');
        deleteFile(avatarPath);
        await user.update({ avatar: undefined });
      }

      res.json({
        success: true,
        message: 'Avatar șters cu succes',
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
