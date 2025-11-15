import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appointments, patients, doctors } from "@/drizzle/schema";
import { eq, and } from "drizzle-orm";

// Test endpoint to check appointments for tomorrow
export async function GET(request: NextRequest) {
  try {
    // Get tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDateString = tomorrow.toISOString().split('T')[0];

    console.log(`Checking for appointments on: ${tomorrowDateString}`);

    // Fetch appointments for tomorrow
    const tomorrowAppointments = await db
      .select({
        appointmentId: appointments.appointmentId,
        appointmentDate: appointments.appointmentDate,
        appointmentTime: appointments.appointmentTime,
        reason: appointments.reason,
        reminderSent: appointments.reminderSent,
        status: appointments.status,
        patientName: patients.name,
        patientEmail: patients.email,
        doctorName: doctors.name,
        doctorSpecialization: doctors.specialization,
      })
      .from(appointments)
      .leftJoin(patients, eq(appointments.patientId, patients.patientId))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.doctorId))
      .where(
        and(
          eq(appointments.appointmentDate, tomorrowDateString),
          eq(appointments.status, 'scheduled')
        )
      );

    return NextResponse.json({
      message: "Test successful",
      tomorrowDate: tomorrowDateString,
      totalAppointments: tomorrowAppointments.length,
      appointments: tomorrowAppointments,
      pendingReminders: tomorrowAppointments.filter(apt => !apt.reminderSent).length
    });

  } catch (error) {
    console.error("Error in test-reminder API:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 }
    );
  }
}