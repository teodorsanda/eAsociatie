import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  FROM_EMAIL,
  APP_URL,
} = process.env;

// Create transporter
const transporter = nodemailer.createTransport({
  host: SMTP_HOST || 'smtp.example.com',
  port: parseInt(SMTP_PORT || '587'),
  secure: SMTP_PORT === '465', // true for 465, false for other ports
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send an email
 */
export const sendEmail = async (options: SendEmailOptions): Promise<boolean> => {
  try {
    // Skip sending if SMTP is not configured
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      console.warn('⚠️  SMTP not configured. Email not sent:', options.subject);
      // In development, log the email content
      console.log('📧 Email content:', {
        to: options.to,
        subject: options.subject,
        html: options.html.substring(0, 200) + '...',
      });
      return false;
    }

    await transporter.sendMail({
      from: FROM_EMAIL || 'noreply@asociatii-proprietari.ro',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    console.log('✅ Email sent:', options.subject, 'to', options.to);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return false;
  }
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (
  email: string,
  resetToken: string
): Promise<boolean> => {
  const resetUrl = `${APP_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #4F46E5; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">🏢 Asociatii Proprietari</h1>
      </div>
      
      <div style="padding: 30px; background-color: #f9fafb;">
        <h2 style="color: #1f2937;">Resetare Parolă</h2>
        
        <p style="color: #4b5563; line-height: 1.6;">
          Ai solicitat resetarea parolei pentru contul tau.
        </p>
        
        <p style="color: #4b5563; line-height: 1.6;">
          Apasa pe butonul de mai jos pentru a crea o noua parola:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #4F46E5; color: white; padding: 14px 28px; 
                    text-decoration: none; border-radius: 8px; font-weight: bold;
                    display: inline-block;">
            Resetare Parolă
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px;">
          Sau copiaza acest link in browser:<br>
          <a href="${resetUrl}" style="color: #4F46E5;">${resetUrl}</a>
        </p>
        
        <p style="color: #dc2626; font-size: 14px; background-color: #fef2f2; 
                   padding: 12px; border-radius: 6px; margin-top: 20px;">
          ⚠️ Acest link expira in 1 ora. Daca nu ai solicitat resetarea parolei, 
          ignora acest email.
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <p style="color: #9ca3af; font-size: 12px; text-align: center;">
          Acest email a fost trimis de platforma Asociatii Proprietari.
        </p>
      </div>
    </div>
  `;

  const text = `
    Resetare Parolă - Asociatii Proprietari
    
    Ai solicitat resetarea parolei pentru contul tau.
    
    Acceseaza linkul de mai jos pentru a crea o noua parola:
    ${resetUrl}
    
    Acest link expira in 1 ora.
    
    Daca nu ai solicitat resetarea parolei, ignora acest email.
  `;

  return sendEmail({
    to: email,
    subject: 'Resetare Parolă - Asociatii Proprietari',
    html,
    text,
  });
};

/**
 * Send email verification email
 */
export const sendVerificationEmail = async (
  email: string,
  verificationToken: string
): Promise<boolean> => {
  const verificationUrl = `${APP_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #4F46E5; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">🏢 Asociatii Proprietari</h1>
      </div>
      
      <div style="padding: 30px; background-color: #f9fafb;">
        <h2 style="color: #1f2937;">Verificare Email</h2>
        
        <p style="color: #4b5563; line-height: 1.6;">
          Bine ai venit pe platforma Asociatii Proprietari!
        </p>
        
        <p style="color: #4b5563; line-height: 1.6;">
          Te rugam sa verifici adresa ta de email apasand pe butonul de mai jos:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #4F46E5; color: white; padding: 14px 28px; 
                    text-decoration: none; border-radius: 8px; font-weight: bold;
                    display: inline-block;">
            Verificare Email
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px;">
          Sau copiaza acest link in browser:<br>
          <a href="${verificationUrl}" style="color: #4F46E5;">${verificationUrl}</a>
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <p style="color: #9ca3af; font-size: 12px; text-align: center;">
          Acest email a fost trimis de platforma Asociatii Proprietari.
        </p>
      </div>
    </div>
  `;

  const text = `
    Verificare Email - Asociatii Proprietari
    
    Bine ai venit!
    
    Te rugam sa verifici adresa ta de email accesand:
    ${verificationUrl}
  `;

  return sendEmail({
    to: email,
    subject: 'Verificare Email - Asociatii Proprietari',
    html,
    text,
  });
};

export default {
  sendEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
};
