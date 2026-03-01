import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { testConnection, syncDatabase } from './database/config';
import authRoutes from './routes/auth';
import associationRoutes from './routes/associations';
import apartmentRoutes from './routes/apartments';
import expenseListRoutes from './routes/expenseLists';
import announcementRoutes from './routes/announcements';
import paymentRoutes from './routes/payments';
import meetingRoutes from './routes/meetings';
import maintenanceRoutes from './routes/maintenance';
import documentRoutes from './routes/documents';
import messageRoutes from './routes/messages';
import vendorRoutes from './routes/vendors';
import userRoutes from './routes/users';
import reportRoutes from './routes/reports';
import auditRoutes from './routes/audit';
import utilityPaymentRoutes from './routes/utilityPayments';
import scheduledTasksRoutes from './routes/scheduledTasks';
import scheduledTasks from './services/scheduledTasks';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { auditMiddleware } from './middleware/audit';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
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
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Request logging
app.use(requestLogger);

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
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/associations', associationRoutes);
app.use('/api/v1/apartments', apartmentRoutes);
app.use('/api/v1/expense-lists', expenseListRoutes);
app.use('/api/v1/announcements', announcementRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/meetings', meetingRoutes);
app.use('/api/v1/maintenance', maintenanceRoutes);
app.use('/api/v1/documents', documentRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/vendors', vendorRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/utility-payments', utilityPaymentRoutes);
app.use('/api/v1/tasks', scheduledTasksRoutes);

// Audit middleware (after routes to capture responses)
app.use(auditMiddleware);

// Error handling
app.use(errorHandler);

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
    await testConnection();
    
    // Sync database (in development)
    if (process.env.NODE_ENV !== 'production') {
      await syncDatabase();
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
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
