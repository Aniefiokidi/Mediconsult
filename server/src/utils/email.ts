import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({ to, subject, html }: EmailOptions): Promise<void> => {
  await transporter.sendMail({
    from: `"MediConsult" <${process.env.FROM_EMAIL}>`,
    to,
    subject,
    html,
  });
};

export const sendDoctorCredentials = async (
  email: string,
  firstName: string,
  tempPassword: string
): Promise<void> => {
  await sendEmail({
    to: email,
    subject: 'Your MediConsult Doctor Account',
    html: `
      <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #FAFAF8;">
        <div style="background: #1B6B4A; padding: 24px; border-radius: 12px; text-align: center; margin-bottom: 32px;">
          <h1 style="color: white; margin: 0; font-size: 24px;">MediConsult</h1>
        </div>
        <h2 style="color: #1A1A18; font-size: 22px;">Welcome, Dr. ${firstName}!</h2>
        <p style="color: #5C5C58; line-height: 1.6;">Your doctor account has been created on MediConsult. Here are your login credentials:</p>
        <div style="background: #F4F4F0; border: 1px solid #E8E8E4; border-radius: 12px; padding: 24px; margin: 24px 0;">
          <p style="margin: 0 0 8px; color: #5C5C58;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 0; color: #5C5C58;"><strong>Temporary Password:</strong> <code style="background: #E8E8E4; padding: 2px 8px; border-radius: 4px;">${tempPassword}</code></p>
        </div>
        <p style="color: #5C5C58; line-height: 1.6;">You will be required to change your password on first login.</p>
        <a href="${process.env.CLIENT_URL}/login" style="display: inline-block; background: #1B6B4A; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">Login to MediConsult</a>
      </div>
    `,
  });
};

export const sendRefillReminder = async (
  email: string,
  firstName: string,
  medicationName: string,
  refillDate: Date
): Promise<void> => {
  await sendEmail({
    to: email,
    subject: `Medication Refill Reminder: ${medicationName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: #1B6B4A; padding: 24px; border-radius: 12px; text-align: center; margin-bottom: 32px;">
          <h1 style="color: white; margin: 0;">MediConsult</h1>
        </div>
        <h2 style="color: #1A1A18;">Refill Reminder</h2>
        <p style="color: #5C5C58;">Hi ${firstName}, your medication <strong>${medicationName}</strong> is due for a refill on <strong>${refillDate.toDateString()}</strong>.</p>
        <p style="color: #5C5C58;">Please ensure you have enough supply or schedule a consultation with your doctor.</p>
        <a href="${process.env.CLIENT_URL}/patient/reminders" style="display: inline-block; background: #1B6B4A; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">Manage Reminders</a>
      </div>
    `,
  });
};

export const sendBookingConfirmation = async (
  email: string,
  firstName: string,
  doctorName: string,
  scheduledAt: Date,
  mode: string
): Promise<void> => {
  await sendEmail({
    to: email,
    subject: 'Booking Confirmed — MediConsult',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: #1B6B4A; padding: 24px; border-radius: 12px; text-align: center; margin-bottom: 32px;">
          <h1 style="color: white; margin: 0;">MediConsult</h1>
        </div>
        <h2 style="color: #1A1A18;">Booking Confirmed!</h2>
        <p style="color: #5C5C58;">Hi ${firstName}, your consultation has been booked successfully.</p>
        <div style="background: #F4F4F0; border-radius: 12px; padding: 24px; margin: 24px 0;">
          <p style="margin: 0 0 8px; color: #5C5C58;"><strong>Doctor:</strong> ${doctorName}</p>
          <p style="margin: 0 0 8px; color: #5C5C58;"><strong>Date & Time:</strong> ${scheduledAt.toLocaleString()}</p>
          <p style="margin: 0; color: #5C5C58;"><strong>Mode:</strong> ${mode}</p>
        </div>
        <a href="${process.env.CLIENT_URL}/patient/bookings" style="display: inline-block; background: #1B6B4A; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">View Bookings</a>
      </div>
    `,
  });
};
