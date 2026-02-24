"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearLogs = exports.getLogs = exports.requestLogger = void 0;
const logs = [];
const requestLogger = (req, res, next) => {
    const startTime = Date.now();
    const logEntry = {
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
        console.log(`${logEntry.timestamp} ${statusColor}[${res.statusCode}]${resetColor} ` +
            `${req.method} ${req.url} - ${logEntry.duration}ms`);
    });
    next();
};
exports.requestLogger = requestLogger;
const getLogs = () => {
    return [...logs];
};
exports.getLogs = getLogs;
const clearLogs = () => {
    logs.length = 0;
};
exports.clearLogs = clearLogs;
//# sourceMappingURL=requestLogger.js.map