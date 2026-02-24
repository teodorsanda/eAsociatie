import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { User, UserStatus, UserRole, ManagementCompany, UserAssociation, Association } from '../database/models';
import { generateToken, authenticate, AuthenticatedRequest } from '../middleware/auth';
import { UnauthorizedError, ValidationError } from '../middleware/errorHandler';

const router = Router();

// Rate limiters for authentication endpoints
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    message: 'Prea multe încercări de autentificare. Încearcă din nou peste 15 minute.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour
  message: {
    success: false,
    message: 'Prea multe conturi create. Încearcă din nou peste o oră.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validation middleware
const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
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

// POST /api/v1/auth/register
router.post(
  '/register',
  registerLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Parola trebuie să aibă cel puțin 8 caractere'),
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim(),
    body('phone').notEmpty().trim(),
    body('gdprConsent').isBoolean().custom(val => val === true)
      .withMessage('Trebuie să acceptați termenii și condițiile GDPR'),
  ],
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, firstName, lastName, phone, role = UserRole.OWNER, gdprConsent = false } = req.body;

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        throw new ValidationError('Acest email este deja înregistrat');
      }

      const user = await User.create({
        email,
        password,
        firstName,
        lastName,
        phone,
        role,
        status: UserStatus.PENDING, // Require email verification before activation
        emailVerified: false,
        gdprConsent: gdprConsent || false,
        gdprConsentDate: gdprConsent ? new Date() : undefined,
      });

      // Note: In production, send verification email here
      // For now, return a message indicating verification is pending
      res.status(201).json({
        success: true,
        message: 'Cont creat cu succes. Vă rugăm să verificați emailul pentru a activa contul.',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            emailVerified: user.emailVerified,
          },
          // Token not provided until email is verified
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/v1/auth/login
router.post(
  '/login',
  loginLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new UnauthorizedError('Email sau parolă incorectă');
      }

      const isValidPassword = await user.validatePassword(password);
      if (!isValidPassword) {
        const newFailedAttempts = user.failedLoginAttempts + 1;
        const shouldLock = newFailedAttempts >= 5;
        const lockedUntil = shouldLock ? new Date(Date.now() + 15 * 60 * 1000) : undefined; // Lock for 15 minutes after 5 failures
        
        await user.update({ 
          failedLoginAttempts: newFailedAttempts,
          lockedUntil
        });
        
        if (shouldLock) {
          throw new UnauthorizedError('Contul este blocat temporar din motive de securitate. Încearcă din nou peste 15 minute.');
        }
        throw new UnauthorizedError('Email sau parolă incorectă');
      }

      if (user.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedError('Contul nu este activ');
      }

      if (user.lockedUntil && user.lockedUntil > new Date()) {
        const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
        throw new UnauthorizedError(`Contul este blocat temporar. Încearcă din nou peste ${remainingMinutes} minute.`);
      }

      await user.update({ lastLoginAt: new Date(), failedLoginAttempts: 0, lockedUntil: undefined });

      const userAssociations = await UserAssociation.findAll({
        where: { userId: user.id, isActive: true },
        include: [
          { model: Association, as: 'association' },
          { model: ManagementCompany, as: 'managementCompany' },
        ],
      });

      const managementCompanyId = userAssociations[0]?.managementCompanyId;
      const token = generateToken(user, managementCompanyId);

      res.json({
        success: true,
        message: 'Autentificare reușită',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role,
            avatar: user.avatar,
            preferredLanguage: user.preferredLanguage,
          },
          associations: userAssociations.map((ua: UserAssociation) => ({
            id: ua.associationId,
            name: (ua as any).association?.name,
            role: ua.role,
            isPrimary: ua.isPrimary,
            managementCompanyId: ua.managementCompanyId,
            managementCompanyName: (ua as any).managementCompany?.name,
          })),
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/auth/me
router.get('/me', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;

    const userAssociations = await UserAssociation.findAll({
      where: { userId: user.id, isActive: true },
      include: [
        { model: Association, as: 'association' },
        { model: ManagementCompany, as: 'managementCompany' },
      ],
    });

    res.json({
      success: true,
      data: {
        user: {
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
        },
        associations: userAssociations.map((ua: UserAssociation) => ({
          id: ua.associationId,
          name: (ua as any).association?.name,
          role: ua.role,
          isPrimary: ua.isPrimary,
          managementCompanyId: ua.managementCompanyId,
          managementCompanyName: (ua as any).managementCompany?.name,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/auth/logout
router.post('/logout', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    res.json({
      success: true,
      message: 'Deconectare reușită',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
