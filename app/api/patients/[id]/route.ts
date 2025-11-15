import { db } from "@/lib/db";
import { patients } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Patient ID is required" },
        { status: 400 }
      );
    }

    // Fetch patient by ID
    const patient = await db
      .select()
      .from(patients)
      .where(eq(patients.patientId, id))
      .limit(1);

    if (patient.length === 0) {
      return NextResponse.json(
        { error: "Patient not found" },
        { status: 404 }
      );
    }

    const patientData = patient[0];

    return NextResponse.json({
      id: patientData.patientId,
      name: patientData.name,
      age: patientData.age,
      gender: patientData.gender,
      bloodGroup: patientData.bloodGroup,
      contactNumber: patientData.contactNumber,
      email: patientData.email,
      address: patientData.address,
      dateOfBirth: patientData.dateOfBirth,
      lastVisit: patientData.lastVisit,
      nextAppointment: patientData.nextAppointment,
    });
  } catch (error) {
    console.error("Error fetching patient:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}