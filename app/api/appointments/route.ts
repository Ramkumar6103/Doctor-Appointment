import { db } from "@/lib/db";
import { appointments, patients, doctors } from "@/drizzle/schema";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// GET - Fetch all appointments with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const date = searchParams.get("date");
    const doctorId = searchParams.get("doctorId");
    const patientId = searchParams.get("patientId");

    // Build conditions first
    const conditions = [];
    if (status) {
      conditions.push(eq(appointments.status, status));
    }
    if (date) {
      conditions.push(eq(appointments.appointmentDate, date));
    }
    if (doctorId) {
      conditions.push(eq(appointments.doctorId, parseInt(doctorId)));
    }
    if (patientId) {
      conditions.push(eq(appointments.patientId, patientId));
    }

    // Build the base query
    const baseQuery = db
      .select({
        appointmentId: appointments.appointmentId,
        patientId: appointments.patientId,
        doctorId: appointments.doctorId,
        appointmentDate: appointments.appointmentDate,
        appointmentTime: appointments.appointmentTime,
        duration: appointments.duration,
        status: appointments.status,
        type: appointments.type,
        reason: appointments.reason,
        notes: appointments.notes,
        reminderSent: appointments.reminderSent,
        createdAt: appointments.createdAt,
        updatedAt: appointments.updatedAt,
        patientName: patients.name,
        patientPhone: patients.contactNumber,
        patientEmail: patients.email,
        doctorName: doctors.name,
        doctorSpecialization: doctors.specialization,
      })
      .from(appointments)
      .leftJoin(patients, eq(appointments.patientId, patients.patientId))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.doctorId));

    // Execute query with or without conditions
    const appointmentList = conditions.length > 0
      ? await baseQuery
        .where(and(...conditions))
        .orderBy(desc(appointments.appointmentDate), desc(appointments.appointmentTime))
      : await baseQuery
        .orderBy(desc(appointments.appointmentDate), desc(appointments.appointmentTime));

    // Format the response
    const formattedAppointments = appointmentList.map((apt) => ({
      appointmentId: apt.appointmentId,
      patientId: apt.patientId,
      doctorId: apt.doctorId,
      appointmentDate: apt.appointmentDate,
      appointmentTime: apt.appointmentTime,
      duration: apt.duration,
      status: apt.status,
      type: apt.type,
      reason: apt.reason,
      notes: apt.notes,
      reminderSent: apt.reminderSent,
      createdAt: apt.createdAt,
      updatedAt: apt.updatedAt,
      patient: {
        name: apt.patientName,
        contactNumber: apt.patientPhone,
        email: apt.patientEmail,
      },
      doctor: {
        name: apt.doctorName,
        specialization: apt.doctorSpecialization,
      },
    }));

    return NextResponse.json(formattedAppointments);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return NextResponse.json(
      { error: "Failed to fetch appointments" },
      { status: 500 }
    );
  }
}

// POST - Create new appointment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      patientId,
      doctorId,
      appointmentDate,
      appointmentTime,
      duration = 30,
      type = "consultation",
      reason,
      notes,
    } = body;

    // Validate required fields
    if (!patientId || !doctorId || !appointmentDate || !appointmentTime) {
      return NextResponse.json(
        { error: "Patient ID, Doctor ID, date, and time are required" },
        { status: 400 }
      );
    }

    // Check for conflicting appointments
    const conflictingAppointment = await db
      .select()
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, doctorId),
          eq(appointments.appointmentDate, appointmentDate),
          eq(appointments.appointmentTime, appointmentTime),
          eq(appointments.status, "scheduled")
        )
      )
      .limit(1);

    if (conflictingAppointment.length > 0) {
      return NextResponse.json(
        { error: "Doctor already has an appointment at this time" },
        { status: 409 }
      );
    }

    // Create new appointment
    const newAppointment = await db
      .insert(appointments)
      .values({
        patientId,
        doctorId,
        appointmentDate,
        appointmentTime,
        duration,
        type,
        reason,
        notes,
        status: "scheduled",
        reminderSent: false,
      })
      .returning();

    return NextResponse.json({
      success: true,
      appointment: newAppointment[0],
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return NextResponse.json(
      { error: "Failed to create appointment" },
      { status: 500 }
    );
  }
}