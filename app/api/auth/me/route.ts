import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { db } from "@/lib/db";
import { doctors } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "No authentication token" },
        { status: 401 }
      );
    }

    // Verify JWT token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    ) as { doctorId: number };

    // Get fresh doctor data
    const doctor = await db
      .select({
        doctorId: doctors.doctorId,
        name: doctors.name,
        email: doctors.email,
        specialization: doctors.specialization,
        contactNumber: doctors.contactNumber,
        licenseNumber: doctors.licenseNumber,
        isActive: doctors.isActive,
      })
      .from(doctors)
      .where(eq(doctors.doctorId, decoded.doctorId))
      .limit(1);

    if (doctor.length === 0 || doctor[0].isActive !== "true") {
      return NextResponse.json(
        { error: "Doctor not found or inactive" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      doctor: doctor[0],
    });
  } catch (error) {
    console.error("Auth verification error:", error);
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401 }
    );
  }
}