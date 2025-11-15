import { db } from "@/lib/db";
import { doctors } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, specialization, contactNumber, licenseNumber } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    // Check if doctor already exists
    const existingDoctor = await db
      .select()
      .from(doctors)
      .where(eq(doctors.email, email))
      .limit(1);

    if (existingDoctor.length > 0) {
      return NextResponse.json(
        { error: "Doctor with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new doctor
    const newDoctor = await db
      .insert(doctors)
      .values({
        name,
        email,
        password: hashedPassword,
        specialization: specialization || null,
        contactNumber: contactNumber || null,
        licenseNumber: licenseNumber || null,
        isActive: "true",
      })
      .returning({
        doctorId: doctors.doctorId,
        name: doctors.name,
        email: doctors.email,
        specialization: doctors.specialization,
      });

    return NextResponse.json({
      success: true,
      doctor: newDoctor[0],
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}