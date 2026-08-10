import nodemailer from "nodemailer";
import { config } from "./config";

let transporter: nodemailer.Transporter | null = null;

function createTransporter() {
  if (!config.email.user || !config.email.pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
}

transporter = createTransporter();

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<boolean> {
  if (!config.email.user || !config.email.pass) {
    console.warn("[Email] Email not configured. Set EMAIL_USER and EMAIL_PASS in .env.local");
    return false;
  }

  if (!transporter) {
    transporter = createTransporter();
  }

  if (!transporter) {
    console.warn("[Email] Failed to create transporter");
    return false;
  }

  try {
    const info = await transporter.sendMail({
      from: { name: config.email.fromName, address: config.email.from },
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ""),
    });
    console.log("[Email] Sent:", info.messageId);
    return true;
  } catch (error: any) {
    console.error("[Email] Failed to send email:", error.message || error.code || error);
    
    if (error.code === 'ESOCKET' || error.message?.includes('SSL')) {
      console.error("[Email] TLS/SSL Error - Check EMAIL_SECURE setting. Use port 587 with secure:false for Gmail");
    }
    
    return false;
  }
}

export function generateOTP(): string {
  const array = new Uint8Array(3);
  crypto.getRandomValues(array);
  return (100000 + (array[0] << 16 | array[1] << 8 | array[2]) % 900000).toString();
}

export function generateResetToken(): string {
  return crypto.randomUUID();
}

export function isEmailConfigured(): boolean {
  return !!(config.email.user && config.email.pass);
}

export async function sendVerificationEmail(email: string, name: string, otp: string): Promise<boolean> {
  return sendEmail({
    to: email,
    subject: "Verify your ResearchOS account",
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #7c3aed, #9333ea); padding: 20px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">ResearchOS</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb;">
          <p style="color: #374151; font-size: 16px;">Hi ${name || "there"},</p>
          <p style="color: #374151; font-size: 16px;">Welcome to ResearchOS! Please verify your email address by entering the code below:</p>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #7c3aed;">${otp}</span>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">This code expires in 10 minutes.</p>
          
          <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">If you didn't create an account, please ignore this email.</p>
        </div>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(email: string, name: string, resetToken: string): Promise<boolean> {
  const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;
  
  return sendEmail({
    to: email,
    subject: "Reset your ResearchOS password",
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #7c3aed, #9333ea); padding: 20px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">ResearchOS</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb;">
          <p style="color: #374151; font-size: 16px;">Hi ${name || "there"},</p>
          <p style="color: #374151; font-size: 16px;">We received a request to reset your password. Click the button below to create a new password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: linear-gradient(135deg, #7c3aed, #9333ea); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">This link expires in 1 hour.</p>
          
          <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">If you didn't request a password reset, please ignore this email or contact support.</p>
        </div>
      </div>
    `,
  });
}