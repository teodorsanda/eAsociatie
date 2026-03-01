import { Op } from 'sequelize';
import { 
  ApartmentCharge, 
  ChargeStatus, 
  Payment, 
  PaymentStatus,
  UtilityPayment,
  UtilityPaymentStatus,
  Association,
  User,
  UserAssociation,
  MaintenanceRequest,
  MaintenanceStatus,
  Announcement,
  Apartment
} from '../database/models';
import emailService from './email';
import logger from '../utils/logger';

// Configuration for scheduled tasks
interface ScheduledTaskConfig {
  penaltyInterestRate: number; // Daily penalty interest rate (e.g., 0.001 for 0.1%)
  maxPenaltyDays: number; // Maximum days after which penalty caps
  overdueReminderDays: number; // Days before due date to send reminder
}

/**
 * Scheduled Tasks Service
 * Handles automated background tasks for the application
 */
class ScheduledTasksService {
  private config: ScheduledTaskConfig = {
    penaltyInterestRate: 0.001, // 0.1% per day
    maxPenaltyDays: 90,
    overdueReminderDays: 7,
  };

  /**
   * Calculate and apply penalties to overdue charges
   * Should run daily
   */
  async calculatePenalties(): Promise<{ processed: number; penaltiesApplied: number }> {
    logger.info('[ScheduledTasks] Starting penalty calculation...');
    
    const today = new Date();
    let processed = 0;
    let penaltiesApplied = 0;

    try {
      // Find all pending/overdue charges that haven't reached max penalty days
      const overdueCharges = await ApartmentCharge.findAll({
        where: {
          status: {
            [Op.in]: [ChargeStatus.PENDING, ChargeStatus.OVERDUE],
          },
          paymentDeadline: {
            [Op.lt]: today,
          },
        },
        include: [
          { model: Apartment, as: 'apartment', include: [{ model: Association, as: 'association' }] },
        ],
      });

      for (const charge of overdueCharges) {
        try {
          const daysOverdue = Math.floor(
            (today.getTime() - new Date(charge.paymentDeadline).getTime()) / (1000 * 60 * 60 * 24)
          );

          if (daysOverdue <= 0) continue;

          // Calculate penalty (simple interest formula)
          const cappedDays = Math.min(daysOverdue, this.config.maxPenaltyDays);
          const penaltyAmount = Number(charge.totalAmount) * this.config.penaltyInterestRate * cappedDays;

          if (penaltyAmount > Number(charge.penaltyAmount)) {
            await charge.update({
              penaltyAmount,
              penaltyCalculatedAt: new Date(),
              status: ChargeStatus.OVERDUE,
            });
            penaltiesApplied++;
          }

          processed++;
        } catch (error) {
          logger.error(`[ScheduledTasks] Error processing charge ${charge.id}:`, error);
        }
      }

      logger.info(`[ScheduledTasks] Penalty calculation complete. Processed: ${processed}, Penalties applied: ${penaltiesApplied}`);
      return { processed, penaltiesApplied };
    } catch (error) {
      logger.error('[ScheduledTasks] Error in penalty calculation:', error);
      throw error;
    }
  }

  /**
   * Send overdue payment reminders
   * Should run daily
   */
  async sendOverdueReminders(): Promise<{ sent: number; failed: number }> {
    logger.info('[ScheduledTasks] Sending overdue payment reminders...');
    
    let sent = 0;
    let failed = 0;

    try {
      // Find charges that are overdue
      const overdueCharges = await ApartmentCharge.findAll({
        where: {
          status: {
            [Op.in]: [ChargeStatus.PENDING, ChargeStatus.OVERDUE],
          },
          paymentDeadline: {
            [Op.lt]: new Date(),
          },
        },
        include: [
          { 
            model: Apartment, 
            as: 'apartment', 
            include: [{ model: Association, as: 'association' }]
          },
          { model: User, as: 'owner' },
        ],
      });

      for (const charge of overdueCharges) {
        try {
          const owner = (charge as any).owner;
          if (!owner || !owner.email) continue;

          const apartment = (charge as any).apartment;
          const association = apartment?.association;

          await emailService.sendEmail({
            to: owner.email,
            subject: `Reminder: Plata restante pentru apartament ${apartment?.apartmentNumber}`,
            html: `
              <h2>Reminder de plată restantă</h2>
              <p>Stimate ${owner.firstName} ${owner.lastName},</p>
              <p>Aveți o plată restantă pentru următoarea chirie/întreținere:</p>
              <ul>
                <li>Apartament: ${apartment?.apartmentNumber}, Scara ${apartment?.staircase}</li>
                <li>Asociația: ${association?.name}</li>
                <li>Sumă totală: ${charge.totalAmount} RON</li>
                <li>Sumă plătită: ${charge.paidAmount} RON</li>
                <li>Rest de plată: ${charge.remainingAmount} RON</li>
                <li>Data scadentă: ${new Date(charge.paymentDeadline).toLocaleDateString('ro-RO')}</li>
                ${Number(charge.penaltyAmount) > 0 ? `<li>Penalități: ${charge.penaltyAmount} RON</li>` : ''}
              </ul>
              <p>Vă rugăm să efectuați plata cât mai curând pentru a evita penalități suplimentare.</p>
              <p>Cu stimă,<br>Administrația Asociației</p>
            `,
          });

          sent++;
        } catch (error) {
          logger.error(`[ScheduledTasks] Failed to send reminder for charge ${charge.id}:`, error);
          failed++;
        }
      }

      logger.info(`[ScheduledTasks] Overdue reminders sent. Sent: ${sent}, Failed: ${failed}`);
      return { sent, failed };
    } catch (error) {
      logger.error('[ScheduledTasks] Error sending overdue reminders:', error);
      throw error;
    }
  }

  /**
   * Send upcoming due date reminders
   * Should run daily
   */
  async sendUpcomingDueReminders(): Promise<{ sent: number; failed: number }> {
    logger.info('[ScheduledTasks] Sending upcoming due date reminders...');
    
    const today = new Date();
    const reminderDate = new Date(today);
    reminderDate.setDate(reminderDate.getDate() + this.config.overdueReminderDays);

    let sent = 0;
    let failed = 0;

    try {
      const upcomingCharges = await ApartmentCharge.findAll({
        where: {
          status: ChargeStatus.PENDING,
          dueDate: {
            [Op.between]: [today, reminderDate],
          },
        },
        include: [
          { 
            model: Apartment, 
            as: 'apartment', 
            include: [{ model: Association, as: 'association' }]
          },
          { model: User, as: 'owner' },
        ],
      });

      for (const charge of upcomingCharges) {
        try {
          const owner = (charge as any).owner;
          if (!owner || !owner.email) continue;

          const apartment = (charge as any).apartment;
          const association = apartment?.association;

          const daysUntilDue = Math.ceil(
            (new Date(charge.dueDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
          );

          await emailService.sendEmail({
            to: owner.email,
            subject: `Reminder: Plată scadentă în ${daysUntilDue} zile`,
            html: `
              <h2>Reminder de plată</h2>
              <p>Stimate ${owner.firstName} ${owner.lastName},</p>
              <p>Aveți o plată scadentă în ${daysUntilDue} zile:</p>
              <ul>
                <li>Apartament: ${apartment?.apartmentNumber}, Scara ${apartment?.staircase}</li>
                <li>Asociația: ${association?.name}</li>
                <li>Sumă de plată: ${charge.totalAmount} RON</li>
                <li>Data scadentă: ${new Date(charge.dueDate).toLocaleDateString('ro-RO')}</li>
              </ul>
              <p>Vă rugăm să vă asigurați că aveți fondurile necesare disponibile.</p>
              <p>Cu stimă,<br>Administrația Asociației</p>
            `,
          });

          sent++;
        } catch (error) {
          logger.error(`[ScheduledTasks] Failed to send upcoming reminder for charge ${charge.id}:`, error);
          failed++;
        }
      }

      logger.info(`[ScheduledTasks] Upcoming due reminders sent. Sent: ${sent}, Failed: ${failed}`);
      return { sent, failed };
    } catch (error) {
      logger.error('[ScheduledTasks] Error sending upcoming reminders:', error);
      throw error;
    }
  }

  /**
   * Update overdue utility payments status
   * Should run daily
   */
  async updateOverdueUtilityPayments(): Promise<{ updated: number }> {
    logger.info('[ScheduledTasks] Updating overdue utility payments...');
    
    const today = new Date();
    let updated = 0;

    try {
      const result = await UtilityPayment.update(
        {
          status: UtilityPaymentStatus.OVERDUE,
        },
        {
          where: {
            status: {
              [Op.in]: [UtilityPaymentStatus.PENDING, UtilityPaymentStatus.PARTIALLY_PAID],
            },
            dueDate: {
              [Op.lt]: today,
            },
          },
        }
      );

      updated = result[0];
      logger.info(`[ScheduledTasks] Updated ${updated} overdue utility payments`);
      return { updated };
    } catch (error) {
      logger.error('[ScheduledTasks] Error updating overdue utility payments:', error);
      throw error;
    }
  }

  /**
   * Auto-close old completed maintenance requests
   * Should run weekly
   */
  async autoCloseMaintenanceRequests(): Promise<{ closed: number }> {
    logger.info('[ScheduledTasks] Auto-closing old maintenance requests...');
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    try {
      const result = await MaintenanceRequest.update(
        {
          status: MaintenanceStatus.RESOLVED,
        },
        {
          where: {
            status: {
              [Op.in]: [MaintenanceStatus.RESOLVED],
            },
            completedAt: {
              [Op.lt]: thirtyDaysAgo,
            },
          },
        }
      );

      const closed = result[0];
      logger.info(`[ScheduledTasks] Auto-closed ${closed} maintenance requests`);
      return { closed };
    } catch (error) {
      logger.error('[ScheduledTasks] Error auto-closing maintenance requests:', error);
      throw error;
    }
  }

  /**
   * Archive old announcements
   * Should run monthly
   */
  async archiveOldAnnouncements(): Promise<{ archived: number }> {
    logger.info('[ScheduledTasks] Archiving old announcements...');
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    try {
      const result = await Announcement.update(
        {
          isPublished: false,
        },
        {
          where: {
            isPublished: true,
            expiresAt: {
              [Op.lt]: thirtyDaysAgo,
            },
          },
        }
      );

      const archived = result[0];
      logger.info(`[ScheduledTasks] Archived ${archived} old announcements`);
      return { archived };
    } catch (error) {
      logger.error('[ScheduledTasks] Error archiving announcements:', error);
      throw error;
    }
  }

  /**
   * Generate monthly reports for associations
   * Should run monthly (e.g., on 1st of each month)
   */
  async generateMonthlyReports(): Promise<{ generated: number }> {
    logger.info('[ScheduledTasks] Generating monthly reports...');
    
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const startOfLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1);
    const endOfLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0);

    let generated = 0;

    try {
      // Get all active associations
      const associations = await Association.findAll({
        where: { isActive: true },
      });

      for (const association of associations) {
        try {
          // Get monthly expenses
          const expenses = await import('../database/models/MonthlyExpenseList').then(m => 
            m.MonthlyExpenseList.findAll({
              where: {
                associationId: association.id,
                createdAt: {
                  [Op.between]: [startOfLastMonth, endOfLastMonth],
                },
              },
            })
          );

          // Get payments received
          const payments = await Payment.findAll({
            where: {
              associationId: association.id,
              status: PaymentStatus.COMPLETED,
              paymentDate: {
                [Op.between]: [startOfLastMonth, endOfLastMonth],
              },
            },
          });

          // Get outstanding charges
          const outstandingCharges = await ApartmentCharge.findAll({
            where: {
              associationId: association.id as any,
              status: {
                [Op.in]: [ChargeStatus.PENDING, ChargeStatus.OVERDUE, ChargeStatus.PARTIALLY_PAID],
              },
            },
          });

          // Calculate totals
          const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.totalAmount || 0), 0);
          const totalPayments = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
          const totalOutstanding = outstandingCharges.reduce((sum, c) => sum + Number(c.remainingAmount || 0), 0);

          // Log the report data (in production, could save to database or send via email)
          logger.info(`[MonthlyReport] Association: ${association.name}`);
          logger.info(`  Period: ${startOfLastMonth.toLocaleDateString('ro-RO')} - ${endOfLastMonth.toLocaleDateString('ro-RO')}`);
          logger.info(`  Total Expenses: ${totalExpenses} RON`);
          logger.info(`  Total Payments Received: ${totalPayments} RON`);
          logger.info(`  Outstanding: ${totalOutstanding} RON`);

          generated++;
        } catch (error) {
          logger.error(`[ScheduledTasks] Error generating report for association ${association.id}:`, error);
        }
      }

      logger.info(`[ScheduledTasks] Generated ${generated} monthly reports`);
      return { generated };
    } catch (error) {
      logger.error('[ScheduledTasks] Error generating monthly reports:', error);
      throw error;
    }
  }

  /**
   * Run all scheduled tasks
   */
  async runAllTasks(): Promise<void> {
    logger.info('[ScheduledTasks] Running all scheduled tasks...');
    
    try {
      await this.calculatePenalties();
      await this.sendOverdueReminders();
      await this.sendUpcomingDueReminders();
      await this.updateOverdueUtilityPayments();
      
      logger.info('[ScheduledTasks] All daily tasks completed successfully');
    } catch (error) {
      logger.error('[ScheduledTasks] Error running scheduled tasks:', error);
      throw error;
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<ScheduledTaskConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

export default new ScheduledTasksService();
