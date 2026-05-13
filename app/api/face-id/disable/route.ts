import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection, findUserByEmail } from "@/lib/db/mongodb";
import { encode, getToken } from "next-auth/jwt";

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

    const collection = await getCollection("users");

    await collection.updateOne(
      { id: dbUser.id },
      {
        $set: {
          faceIdEnabled: false,
          faceDescriptor: null,
          faceRegisteredAt: null,
          updatedAt: new Date(),
        },
      },
    );

    const token = await getToken({
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET!,
    });

    if (token) {
      (token as any).faceIdEnabled = false;
      (token as any).faceVerified = true;

      const newToken = await encode({
        token,
        secret: process.env.NEXTAUTH_SECRET!,
        maxAge: 30 * 24 * 60 * 60,
      });

      const isSecure = process.env.NODE_ENV === "production";
      const response = NextResponse.json({ success: true });

      response.cookies.set("next-auth.session-token", newToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: isSecure,
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });

      if (isSecure) {
        response.cookies.set("__Secure-next-auth.session-token", newToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: true,
          path: "/",
          maxAge: 30 * 24 * 60 * 60,
        });
      }

      return response;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Face disable error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to disable Face ID" },
      { status: 500 },
    );
  }
}
