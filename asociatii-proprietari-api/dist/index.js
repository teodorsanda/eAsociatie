"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const config_1 = require("./database/config");
const auth_1 = __importDefault(require("./routes/auth"));
const associations_1 = __importDefault(require("./routes/associations"));
const apartments_1 = __importDefault(require("./routes/apartments"));
const expenseLists_1 = __importDefault(require("./routes/expenseLists"));
const announcements_1 = __importDefault(require("./routes/announcements"));
const payments_1 = __importDefault(require("./routes/payments"));
const meetings_1 = __importDefault(require("./routes/meetings"));
const maintenance_1 = __importDefault(require("./routes/maintenance"));
const documents_1 = __importDefault(require("./routes/documents"));
const messages_1 = __importDefault(require("./routes/messages"));
const vendors_1 = __importDefault(require("./routes/vendors"));
const users_1 = __importDefault(require("./routes/users"));
const reports_1 = __importDefault(require("./routes/reports"));
const errorHandler_1 = require("./middleware/errorHandler");
const requestLogger_1 = require("./middleware/requestLogger");
const path_1 = __importDefault(require("path"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Security middleware
app.use((0, helmet_1.default)({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            scriptSrc: ["'self'"],
        },
    },
}));
// CORS configuration
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
// Body parsing
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Static files for uploads
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
// Request logging
app.use(requestLogger_1.requestLogger);
// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
// API Routes
app.use('/api/v1/auth', auth_1.default);
app.use('/api/v1/associations', associations_1.default);
app.use('/api/v1/apartments', apartments_1.default);
app.use('/api/v1/expense-lists', expenseLists_1.default);
app.use('/api/v1/announcements', announcements_1.default);
app.use('/api/v1/payments', payments_1.default);
app.use('/api/v1/meetings', meetings_1.default);
app.use('/api/v1/maintenance', maintenance_1.default);
app.use('/api/v1/documents', documents_1.default);
app.use('/api/v1/messages', messages_1.default);
app.use('/api/v1/vendors', vendors_1.default);
app.use('/api/v1/users', users_1.default);
app.use('/api/v1/reports', reports_1.default);
// Error handling
app.use(errorHandler_1.errorHandler);
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta nu a fost găsită',
    });
});
// Start server
const startServer = async () => {
    try {
        // Test database connection
        await (0, config_1.testConnection)();
        // Sync database (in development)
        if (process.env.NODE_ENV !== 'production') {
            await (0, config_1.syncDatabase)();
        }
        app.listen(PORT, () => {
            console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🏢 Asociatii Proprietari API                           ║
║   Server running on port ${PORT}                            ║
║   Environment: ${process.env.NODE_ENV || 'development'}                        ║
║                                                           ║
║   Endpoints:                                              ║
║   - POST /api/v1/auth/login                              ║
║   - GET  /api/v1/associations                            ║
║   - GET  /api/v1/apartments                              ║
║   - GET  /api/v1/expense-lists                           ║
║   - GET  /api/v1/announcements                           ║
║   - GET  /api/v1/payments                                ║
║   - GET  /api/v1/meetings                                ║
║   - GET  /api/v1/maintenance                             ║
║   - GET  /api/v1/documents                               ║
║   - GET  /api/v1/messages                                ║
║   - GET  /api/v1/vendors                                 ║
║   - GET  /api/v1/reports                                 ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
exports.default = app;
//# sourceMappingURL=index.js.map