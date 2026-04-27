import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({
        success: true,
        message: "Already logged out",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Logged out successfully. Please clear your session via client.",
    });
  } catch (error) {
    console.error("[Logout] Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}