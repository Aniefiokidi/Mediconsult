import cron from 'node-cron';
import prisma from '../prisma/client';
import { sendRefillReminder } from '../utils/email';

export const startCronJobs = (): void => {
  // Daily at 8:00 AM — refill reminders
  cron.schedule('0 8 * * *', async () => {
    console.log('[CRON] Running refill reminder check...');
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    threeDaysFromNow.setHours(23, 59, 59, 999);

    const targetStart = new Date();
    targetStart.setDate(targetStart.getDate() + 3);
    targetStart.setHours(0, 0, 0, 0);

    const reminders = await prisma.refillReminder.findMany({
      where: {
        isActive: true,
        refillDate: { gte: targetStart, lte: threeDaysFromNow },
      },
      include: {
        patient: {
          include: { user: { select: { email: true } } },
        },
      },
    });

    for (const reminder of reminders) {
      try {
        await sendRefillReminder(
          reminder.patient.user.email,
          reminder.patient.firstName,
          reminder.medicationName,
          reminder.refillDate
        );
        console.log(`[CRON] Reminder sent to ${reminder.patient.user.email}`);
      } catch (err) {
        console.error(`[CRON] Failed to send reminder:`, err);
      }
    }

    console.log(`[CRON] Processed ${reminders.length} refill reminders`);
  });

  console.log('[CRON] Jobs scheduled');
};
