import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection, findUserByEmail } from "@/lib/db/mongodb";

/**
 * POST /api/user/upload-image - Upload profile image to Cloudinary
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string; email?: string } } | null;
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const dbUser = await findUserByEmail(session.user.email);
    if (!dbUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // Check file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, error: "Only image files are allowed" },
        { status: 400 }
      );
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "File size must be less than 5MB" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Get Cloudinary credentials from env
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { success: false, error: "Cloudinary not configured" },
        { status: 500 }
      );
    }

    // Create signature for Cloudinary upload
    const timestamp = Math.round(Date.now() / 1000);
    const folder = "researchos-profiles";

    // Create the signature string
    const signatureString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const crypto = await import("crypto");
    const signature = crypto.createHash("sha1").update(signatureString).digest("hex");

    // Upload to Cloudinary
    const formDataUpload = new FormData();
    formDataUpload.append("file", new Blob([buffer], { type: file.type }), file.name);
    formDataUpload.append("timestamp", timestamp.toString());
    formDataUpload.append("folder", folder);
    formDataUpload.append("signature", signature);
    formDataUpload.append("api_key", apiKey);

    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formDataUpload,
      }
    );

    if (!cloudinaryResponse.ok) {
      throw new Error("Cloudinary upload failed");
    }

    const result = await cloudinaryResponse.json();
    const imageUrl = result.secure_url;

    // Update user document with new profile image
    const usersCollection = await getCollection("users");
    await usersCollection.updateOne(
      { id: dbUser.id },
      { $set: { image: imageUrl, updatedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      url: imageUrl,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload image" },
      { status: 500 }
    );
  }
}