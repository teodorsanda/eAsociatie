import { Request, Response, NextFunction } from 'express';
import { User, UserRole, UserAssociation } from '../database/models';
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
export declare const generateToken: (user: User, managementCompanyId?: string) => string;
export declare const verifyToken: (token: string) => JwtPayload;
export declare const authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const authorize: (...allowedRoles: UserRole[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireAssociation: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
declare const _default: {
    generateToken: (user: User, managementCompanyId?: string) => string;
    verifyToken: (token: string) => JwtPayload;
    authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    authorize: (...allowedRoles: UserRole[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
    requireAssociation: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
};
export default _default;
//# sourceMappingURL=auth.d.ts.map