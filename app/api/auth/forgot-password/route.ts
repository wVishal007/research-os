import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail, createPasswordResetToken } from "@/lib/db/mongodb";
import { generateResetToken, sendPasswordResetEmail, isEmailConfigured } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "If that email exists, we'll send a reset link" },
        { status: 200 }
      );
    }

    if (!user.isVerified) {
      return NextResponse.json(
        { success: false, error: "Please verify your email first" },
        { status: 400 }
      );
    }

    if (!user.password) {
      return NextResponse.json(
        { success: false, error: "This account uses Google sign-in. Reset your Google password instead." },
        { status: 400 }
      );
    }

    if (!isEmailConfigured()) {
      return NextResponse.json(
        { success: false, error: "Password reset not available. Email is not configured on the server." },
        { status: 503 }
      );
    }

    const resetToken = generateResetToken();
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    await createPasswordResetToken(email, resetToken, resetTokenExpiry);

    const emailSent = await sendPasswordResetEmail(email, user.name, resetToken);

    if (!emailSent) {
      return NextResponse.json(
        { success: false, error: "Failed to send reset email. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "If that email exists, we've sent a reset link",
    });
  } catch (error) {
    console.error("[ForgotPassword] Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}