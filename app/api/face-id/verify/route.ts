import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection, findUserByEmail } from "@/lib/db/mongodb";
import { verifyFaceMatch } from "@/lib/face-recognition/comparison";
import { encode, getToken } from "next-auth/jwt";

const SIMILARITY_THRESHOLD = 0.55;

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as {
      user?: { id?: string; email?: string };
    } | null;

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 },
      );
    }

    const dbUser = await findUserByEmail(session.user.email);
    if (!dbUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    const body = await request.json();
    const { descriptor } = body as { descriptor?: number[] };

    if (!descriptor || !Array.isArray(descriptor) || descriptor.length !== 128) {
      return NextResponse.json(
        { success: false, error: "Valid face descriptor required" },
        { status: 400 },
      );
    }

    const collection = await getCollection("users");
    const user = await collection.findOne({ id: dbUser.id });

    if (!user?.faceDescriptor) {
      return NextResponse.json(
        { success: false, error: "No face registered for this account" },
        { status: 404 },
      );
    }

    const result = verifyFaceMatch(descriptor, user.faceDescriptor);

    if (!result.match) {
      return NextResponse.json({
        success: false,
        match: false,
        confidence: result.confidence,
        processingTimeMs: result.processingTimeMs,
        threshold: SIMILARITY_THRESHOLD,
      });
    }

    const token = await getToken({
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET!,
    });

    if (token) {
      (token as any).faceVerified = true;

      const newToken = await encode({
        token,
        secret: process.env.NEXTAUTH_SECRET!,
        maxAge: 30 * 24 * 60 * 60,
      });

      const isSecure = process.env.NODE_ENV === "production";
      const response = NextResponse.json({
        success: true,
        match: true,
        confidence: result.confidence,
        processingTimeMs: result.processingTimeMs,
      });

      const cookieName = isSecure
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token";

      response.cookies.set(cookieName, newToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: isSecure,
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });

      if (!isSecure) {
        response.cookies.set("next-auth.session-token", newToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: false,
          path: "/",
          maxAge: 30 * 24 * 60 * 60,
        });
      }

      return response;
    }

    return NextResponse.json({
      success: true,
      match: true,
      confidence: result.confidence,
      processingTimeMs: result.processingTimeMs,
    });
  } catch (error) {
    console.error("Face verification error:", error);
    return NextResponse.json(
      { success: false, error: "Verification failed" },
      { status: 500 },
    );
  }
}
