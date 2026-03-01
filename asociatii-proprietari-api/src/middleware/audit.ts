import { Request, Response, NextFunction } from 'express';
import { AuditLog, AuditAction, AuditResource } from '../database/models';
import { AuthenticatedRequest } from './auth';

interface AuditLogInput {
  userId?: string;
  associationId?: string;
  action: AuditAction;
  resource: AuditResource;
  resourceId?: string;
  description: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Create an audit log entry
 */
export const createAuditLog = async (input: AuditLogInput): Promise<AuditLog> => {
  try {
    const log = await AuditLog.create({
      ...input,
    });
    return log;
  } catch (error) {
    // Log error but don't throw - audit logging should not break main flow
    console.error('Error creating audit log:', error);
    throw error;
  }
};

/**
 * Middleware to automatically log HTTP requests
 */
export const auditMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // Capture original json method
  const originalJson = res.json.bind(res);

  // Override json method to log after response
  res.json = function (data: any) {
    // Only log successful API calls (2xx status codes)
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const authReq = req as AuthenticatedRequest;
      
      // Determine action based on HTTP method
      let action: AuditAction;
      switch (req.method) {
        case 'POST':
          action = AuditAction.CREATE;
          break;
        case 'PUT':
        case 'PATCH':
          action = AuditAction.UPDATE;
          break;
        case 'DELETE':
          action = AuditAction.DELETE;
          break;
        default:
          action = AuditAction.VIEW;
      }

      // Extract resource from route
      const resource = extractResourceFromRoute(req.path);

      // Determine if we should log this request
      if (resource && shouldAuditRoute(req.path, req.method)) {
        // Async log without blocking response
        createAuditLog({
          userId: authReq.user?.id,
          associationId: authReq.associationId,
          action,
          resource,
          description: `${req.method} ${req.path}`,
          ipAddress: req.ip || req.socket.remoteAddress,
          userAgent: req.get('user-agent'),
        }).catch(err => console.error('Audit log error:', err));
      }
    }

    return originalJson(data);
  };

  next();
};

/**
 * Extract resource type from route path
 */
const extractResourceFromRoute = (path: string): AuditResource | null => {
  const routeMap: { [key: string]: AuditResource } = {
    '/auth': AuditResource.AUTH,
    '/users': AuditResource.USER,
    '/associations': AuditResource.ASSOCIATION,
    '/apartments': AuditResource.APARTMENT,
    '/payments': AuditResource.PAYMENT,
    '/expense-lists': AuditResource.EXPENSE,
    '/funds': AuditResource.FUND,
    '/announcements': AuditResource.ANNOUNCEMENT,
    '/meetings': AuditResource.MEETING,
    '/maintenance': AuditResource.MAINTENANCE,
    '/documents': AuditResource.DOCUMENT,
    '/messages': AuditResource.MESSAGE,
    '/vendors': AuditResource.VENDOR,
  };

  for (const [route, resource] of Object.entries(routeMap)) {
    if (path.includes(route)) {
      return resource;
    }
  }

  return null;
};

/**
 * Determine if a route should be audited
 */
const shouldAuditRoute = (path: string, method: string): boolean => {
  // Skip certain routes
  const skipRoutes = [
    '/health',
    '/api/v1/auth/login',
    '/api/v1/auth/me',
    '/api/v1/auth/logout',
    '/api/v1/auth/forgot-password',
  ];

  for (const skip of skipRoutes) {
    if (path.includes(skip)) {
      return false;
    }
  }

  // Only audit POST, PUT, PATCH, DELETE
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
};

/**
 * Log a specific action manually
 */
export const logAction = (
  userId: string | undefined,
  associationId: string | undefined,
  action: AuditAction,
  resource: AuditResource,
  description: string,
  options?: {
    resourceId?: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }
) => {
  return createAuditLog({
    userId,
    associationId,
    action,
    resource,
    description,
    ...options,
  });
};

export default {
  createAuditLog,
  auditMiddleware,
  logAction,
};
