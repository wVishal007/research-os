export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { escapeRegex } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username || username.trim().length < 1) {
      return NextResponse.json(
        { success: false, error: "Search term is required" },
        { status: 400 }
      );
    }

    if (username.trim().length > 100) {
      return NextResponse.json(
        { success: false, error: "Search term is too long" },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();

    const term = new RegExp(escapeRegex(username.trim()), "i");
    const users = await db.collection("users").find({
      $or: [
        { name: term },
        { email: term },
        { id: term },
      ],
    }).limit(20).toArray();

    const results = users.map((user: any) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image || null,
      bio: user.bio || null,
      followers: user.followers?.length || 0,
      following: user.following?.length || 0,
      createdAt: user.createdAt,
    }));

    return NextResponse.json({
      success: true,
      users: results,
      count: results.length,
    });
  } catch (error) {
    console.error("User search error:", error);
    return NextResponse.json(
      { success: false, error: "Search failed" },
      { status: 500 }
    );
  }
}
