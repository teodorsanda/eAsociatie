import { Router, Response, NextFunction } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../database/models';
import scheduledTasks from '../services/scheduledTasks';
import { AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// All routes require admin authentication
router.use(authenticate);

/**
 * POST /api/v1/tasks/run-all - Manually trigger all scheduled tasks
 */
router.post('/run-all', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await scheduledTasks.runAllTasks();
    
    res.json({
      success: true,
      message: 'All scheduled tasks completed successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/calculate-penalties - Calculate penalties for overdue charges
 */
router.post('/calculate-penalties', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.calculatePenalties();
    
    res.json({
      success: true,
      message: 'Penalty calculation completed',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/send-overdue-reminders - Send overdue payment reminders
 */
router.post('/send-overdue-reminders', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.sendOverdueReminders();
    
    res.json({
      success: true,
      message: 'Overdue reminders sent',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/send-upcoming-reminders - Send upcoming due date reminders
 */
router.post('/send-upcoming-reminders', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.sendUpcomingDueReminders();
    
    res.json({
      success: true,
      message: 'Upcoming due reminders sent',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/update-overdue-utility - Update overdue utility payments
 */
router.post('/update-overdue-utility', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.updateOverdueUtilityPayments();
    
    res.json({
      success: true,
      message: 'Overdue utility payments updated',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/auto-close-maintenance - Auto-close old maintenance requests
 */
router.post('/auto-close-maintenance', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.autoCloseMaintenanceRequests();
    
    res.json({
      success: true,
      message: 'Old maintenance requests auto-closed',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/archive-announcements - Archive old announcements
 */
router.post('/archive-announcements', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.archiveOldAnnouncements();
    
    res.json({
      success: true,
      message: 'Old announcements archived',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/tasks/generate-monthly-reports - Generate monthly reports
 */
router.post('/generate-monthly-reports', authorize(UserRole.PROPERTY_ADMIN), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await scheduledTasks.generateMonthlyReports();
    
    res.json({
      success: true,
      message: 'Monthly reports generated',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
