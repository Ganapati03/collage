import nodemailer from 'nodemailer';
import connectDB from './db';
import SystemConfig from '@/models/SystemConfig';

/**
 * Sends an email using the strictly database-configured SMTP credentials.
 * @param to The recipient email address
 * @param subject The subject line of the email
 * @param html The HTML body of the email
 */
export async function sendEmail(to: string, subject: string, html: string) {
  try {
    await connectDB();
    const config = await SystemConfig.getSingleton();

    const user = config.smtpEmail;
    const pass = config.smtpPassword;

    if (!user || !pass) {
      throw new Error("SMTP Credentials not configured in the Placement Admin UI. Please configure them first.");
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    });

    const info = await transporter.sendMail({
      from: `"Atria Placement Cell" <${user}>`,
      to,
      subject,
      html,
    });
    
    console.log("Message sent: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
}
