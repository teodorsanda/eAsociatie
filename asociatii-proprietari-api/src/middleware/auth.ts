import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User, UserRole, UserStatus, UserAssociation, ManagementCompany, Association } from '../database/models';
import { isBlacklisted } from '../services/redis';
import { Op } from 'sequelize';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Parse JWT expiration to seconds for blacklist TTL
const parseExpiresInToSeconds = (expiresIn: string): number => {
  const match = expiresIn.match(/^(\d+)([dhms])$/);
  if (!match) return 7 * 24 * 60 * 60; // Default 7 days
  const value = parseInt(match[1]);
  const unit = match[2];
  switch (unit) {
    case 'd': return value * 24 * 60 * 60;
    case 'h': return value * 60 * 60;
    case 'm': return value * 60;
    case 's': return value;
    default: return 7 * 24 * 60 * 60;
  }
};

// Throw error if JWT_SECRET is not set in production
if (!JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET environment variable is required in production');
} else if (!JWT_SECRET) {
  console.warn('⚠️  WARNING: Using default JWT secret. Set JWT_SECRET in environment for production.');
}

const getJwtSecret = (): string => {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return JWT_SECRET;
};

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  managementCompanyId?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: User;
  userAssociation?: UserAssociation;
  associationId?: string;
  managementCompanyId?: string;
}

export const generateToken = (user: User, managementCompanyId?: string): string => {
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    managementCompanyId: user.role === UserRole.PROPERTY_ADMIN ? managementCompanyId : undefined,
  };

  const options: SignOptions = {
    expiresIn: JWT_EXPIRES_IN,
  };

  return jwt.sign(payload, getJwtSecret(), options);
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, getJwtSecret()) as JwtPayload;
};

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Token de acces lipsă sau invalid',
      });
      return;
    }

    const token = authHeader.substring(7);
    
    // Check if token is blacklisted
    const blacklisted = await isBlacklisted(token);
    if (blacklisted) {
      res.status(401).json({
        success: false,
        message: 'Token-ul a fost revocat',
      });
      return;
    }
    
    const payload = verifyToken(token);

    const user = await User.findByPk(payload.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Utilizator negăsit',
      });
      return;
    }

    if (user.status !== UserStatus.ACTIVE) {
      res.status(403).json({
        success: false,
        message: 'Contul nu este activ',
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: 'Token-ul a expirat',
      });
      return;
    }
    
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: 'Token invalid',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Eroare la autentificare',
    });
  }
};

// Role-based access control
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Nu ești autentificat',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Nu ai permisiunea necesară',
      });
      return;
    }

    next();
  };
};

// Multi-tenant middleware
export const requireAssociation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const associationId = req.params.associationId;
    const user = req.user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Nu ești autentificat',
      });
      return;
    }

    // Property admin can access any association
    if (user.role === UserRole.PROPERTY_ADMIN) {
      if (associationId) {
        const association = await Association.findByPk(associationId);
        if (!association) {
          res.status(404).json({
            success: false,
            message: 'Asociație negăsită',
          });
          return;
        }
        req.associationId = associationId;
        req.managementCompanyId = association.managementCompanyId;
      }
      next();
      return;
    }

    // For other roles, associationId is required
    if (!associationId) {
      res.status(400).json({
        success: false,
        message: 'ID-ul asociației este necesar',
      });
      return;
    }

    // Check if user has access to this association
    const userAssociation = await UserAssociation.findOne({
      where: {
        userId: user.id,
        associationId,
        isActive: true,
      },
    });

    if (!userAssociation) {
      res.status(403).json({
        success: false,
        message: 'Nu ai acces la această asociație',
      });
      return;
    }

    req.userAssociation = userAssociation;
    req.associationId = associationId;
    req.managementCompanyId = userAssociation.managementCompanyId;
    next();
  } catch (error) {
    console.error('Error in requireAssociation middleware:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la verificarea accesului',
    });
  }
};

export default {
  generateToken,
  verifyToken,
  authenticate,
  authorize,
  requireAssociation,
};
