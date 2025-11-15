import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { patients } from "@/drizzle/schema";
import { count } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const [result] = await db
      .select({ value: count() })
      .from(patients);

    return NextResponse.json({ count: result.value });
  } catch (error) {
    console.error("Error getting patient count:", error);
    return NextResponse.json(
      { error: "Failed to get patient count" },
      { status: 500 }
    );
  }
}