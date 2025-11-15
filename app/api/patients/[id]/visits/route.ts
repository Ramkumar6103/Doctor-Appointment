import { db } from "@/lib/db";
import { visits, doctors, patients } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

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

    // Fetch visits for the patient
    const patientVisits = await db
      .select({
        id: visits.visitId,
        patientId: visits.patientId,
        visitDate: visits.visitDate,
        reason: visits.reason,
        notes: visits.notes,
        doctor: doctors.name,
      })
      .from(visits)
      .leftJoin(doctors, eq(visits.doctorId, doctors.doctorId))
      .where(eq(visits.patientId, id))
      .orderBy(visits.visitDate);

    return NextResponse.json(patientVisits);
  } catch (error) {
    console.error("Error fetching patient visits:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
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

    // Get the logged-in doctor from JWT token
    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      );
    }

    // Verify JWT token
    let decoded: { doctorId: number };
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as { doctorId: number };
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid authentication token" },
        { status: 401 }
      );
    }

    const doctorId = decoded.doctorId;

    const body = await request.json();
    const { visitDate, reason, notes } = body;

    // Validate required fields
    if (!visitDate || !reason) {
      return NextResponse.json(
        { error: "Visit date and reason are required" },
        { status: 400 }
      );
    }

    // Get the doctor's name for the response
    const doctorInfo = await db
      .select({ name: doctors.name })
      .from(doctors)
      .where(eq(doctors.doctorId, doctorId))
      .limit(1);

    if (doctorInfo.length === 0) {
      return NextResponse.json(
        { error: "Doctor not found" },
        { status: 404 }
      );
    }

    // Insert the new visit with the logged-in doctor's ID
    const newVisit = await db
      .insert(visits)
      .values({
        patientId: id,
        doctorId: doctorId,
        visitDate: visitDate,
        reason: reason,
        notes: notes || null,
      })
      .returning();

    // Update the patient's lastVisit field with the new visit date
    await db
      .update(patients)
      .set({ 
        lastVisit: visitDate,
        updatedAt: new Date()
      })
      .where(eq(patients.patientId, id));

    return NextResponse.json({
      message: "Visit added successfully",
      visit: {
        id: newVisit[0].visitId,
        patientId: newVisit[0].patientId,
        visitDate: newVisit[0].visitDate,
        reason: newVisit[0].reason,
        notes: newVisit[0].notes,
        doctor: `Dr. ${doctorInfo[0].name}`,
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Error creating visit:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}