import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail, createUser, updateUserOTP } from "@/lib/db/mongodb";
import { generateOTP, sendVerificationEmail, isEmailConfigured } from "@/lib/email";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "Invalid email format" },
        { status: 400 }
      );
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      if (existingUser.provider === "google") {
        return NextResponse.json(
          { success: false, error: "This email is already registered with Google. Please sign in with Google." },
          { status: 400 }
        );
      }
      if (!existingUser.isVerified) {
        return NextResponse.json(
          { success: false, error: "Account exists but not verified. Please check your email for verification code." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, error: "Email already registered" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    if (!isEmailConfigured()) {
      console.warn("[Signup] Email not configured - skipping verification email");
      await createUser({
        id: Math.random().toString(36).substring(2, 15),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        isVerified: true,
        provider: "email",
      });
      return NextResponse.json({
        success: true,
        message: "Account created successfully (email verification skipped - configure email in .env.local)",
        emailConfigured: false,
      });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await createUser({
      id: Math.random().toString(36).substring(2, 15),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      isVerified: false,
      provider: "email",
      otp,
      otpExpiry,
    });

    const emailSent = await sendVerificationEmail(email, name, otp);

    if (!emailSent) {
      return NextResponse.json(
        { success: false, error: "Failed to send verification email. Please check your email configuration or try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Verification code sent to your email",
    });
  } catch (error) {
    console.error("[Signup] Signup error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}