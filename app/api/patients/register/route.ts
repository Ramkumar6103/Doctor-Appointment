import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import { patients } from "@/drizzle/schema";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    // Generate a new patient ID (P followed by 3 digits)
    const patientId = `P${Math.floor(Math.random() * 900 + 100)}`;

    // Get current date for default lastVisit
    const currentDate = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD

    // Prepare patient data
    const patientData = {
      patientId,
      name: data.name,
      age: data.age,
      gender: data.gender,
      bloodGroup: data.bloodGroup,
      contactNumber: data.contactNumber,
      email: data.email,
      address: data.address,
      dateOfBirth: data.dateOfBirth,
      lastVisit: currentDate, // Set default lastVisit to current date
      // Optional fields
      medicalHistory: data.medicalHistory || null,
      currentSymptoms: data.currentSymptoms || null,
    };

    // Check if email already exists
    const existingPatient = await db
      .select()
      .from(patients)
      .where(eq(patients.email, data.email))
      .limit(1);

    if (existingPatient.length > 0) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    // Insert new patient
    const [newPatient] = await db.insert(patients).values(patientData).returning();

    return NextResponse.json(newPatient, { status: 201 });
  } catch (err) {
    console.error("Error creating patient:", err);
    return NextResponse.json(
      { error: "Failed to create patient" },
      { status: 500 }
    );
  }
}