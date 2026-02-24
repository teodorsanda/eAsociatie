import { Request, Response, NextFunction } from 'express';
interface LogEntry {
    method: string;
    url: string;
    ip: string;
    userAgent?: string;
    timestamp: string;
    duration?: number;
}
export declare const requestLogger: (req: Request, res: Response, next: NextFunction) => void;
export declare const getLogs: () => LogEntry[];
export declare const clearLogs: () => void;
export {};
//# sourceMappingURL=requestLogger.d.ts.map