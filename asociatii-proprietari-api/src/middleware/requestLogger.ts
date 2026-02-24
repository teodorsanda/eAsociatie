import { Request, Response, NextFunction } from 'express';

interface LogEntry {
  method: string;
  url: string;
  ip: string;
  userAgent?: string;
  timestamp: string;
  duration?: number;
}

const logs: LogEntry[] = [];

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const logEntry: LogEntry = {
    method: req.method,
    url: req.url,
    ip: req.ip || req.socket.remoteAddress || 'unknown',
    userAgent: req.get('user-agent'),
    timestamp: new Date().toISOString(),
  };

  // Log on response finish
  res.on('finish', () => {
    logEntry.duration = Date.now() - startTime;
    logs.push(logEntry);

    // Keep only last 1000 logs in memory
    if (logs.length > 1000) {
      logs.shift();
    }

    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : res.statusCode >= 300 ? '\x1b[33m' : '\x1b[32m';
    const resetColor = '\x1b[0m';

    console.log(
      `${logEntry.timestamp} ${statusColor}[${res.statusCode}]${resetColor} ` +
      `${req.method} ${req.url} - ${logEntry.duration}ms`
    );
  });

  next();
};

export const getLogs = (): LogEntry[] => {
  return [...logs];
};

export const clearLogs = (): void => {
  logs.length = 0;
};
