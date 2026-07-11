import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail, verifyUserEmail, incrementOTPAttempts, resetOTPAttempts } from "@/lib/db/mongodb";

const MAX_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, error: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    if (user.isVerified) {
      return NextResponse.json(
        { success: false, error: "Account already verified" },
        { status: 400 }
      );
    }

    if (user.otpLockedUntil && new Date(user.otpLockedUntil) > new Date()) {
      const remainingMs = new Date(user.otpLockedUntil).getTime() - Date.now();
      const remainingMin = Math.ceil(remainingMs / 60000);
      return NextResponse.json(
        { success: false, error: `Account locked due to too many failed attempts. Try again in ${remainingMin} minute(s).` },
        { status: 429 }
      );
    }

    if (!user.otp || user.otp !== otp) {
      const { attempts, lockedUntil } = await incrementOTPAttempts(email);
      const remaining = MAX_ATTEMPTS - attempts;

      if (lockedUntil) {
        return NextResponse.json(
          { success: false, error: "Too many failed attempts. Account locked for 15 minutes." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { success: false, error: `Invalid verification code. ${remaining} attempt(s) remaining.` },
        { status: 400 }
      );
    }

    if (!user.otpExpiry || new Date(user.otpExpiry) < new Date()) {
      return NextResponse.json(
        { success: false, error: "Verification code expired. Please request a new one." },
        { status: 400 }
      );
    }

    await verifyUserEmail(email);
    await resetOTPAttempts(email);

    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error("[Verify] Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}