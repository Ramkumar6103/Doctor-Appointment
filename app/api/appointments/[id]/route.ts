import { db } from "@/lib/db";
import { appointments, patients, doctors } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// GET - Fetch single appointment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const appointmentId = parseInt(id);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: "Invalid appointment ID" },
        { status: 400 }
      );
    }

    const appointment = await db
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
      .leftJoin(doctors, eq(appointments.doctorId, doctors.doctorId))
      .where(eq(appointments.appointmentId, appointmentId))
      .limit(1);

    if (appointment.length === 0) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    const apt = appointment[0];
    const formattedAppointment = {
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
    };

    return NextResponse.json(formattedAppointment);
  } catch (error) {
    console.error("Error fetching appointment:", error);
    return NextResponse.json(
      { error: "Failed to fetch appointment" },
      { status: 500 }
    );
  }
}

// PUT - Update appointment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const appointmentId = parseInt(id);
    const body = await request.json();

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: "Invalid appointment ID" },
        { status: 400 }
      );
    }

    const {
      appointmentDate,
      appointmentTime,
      duration,
      status,
      type,
      reason,
      notes,
      reminderSent,
    } = body;

    // Check if appointment exists
    const existingAppointment = await db
      .select()
      .from(appointments)
      .where(eq(appointments.appointmentId, appointmentId))
      .limit(1);

    if (existingAppointment.length === 0) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    // Update appointment
    const updatedAppointment = await db
      .update(appointments)
      .set({
        appointmentDate,
        appointmentTime,
        duration,
        status,
        type,
        reason,
        notes,
        reminderSent,
        updatedAt: new Date(),
      })
      .where(eq(appointments.appointmentId, appointmentId))
      .returning();

    return NextResponse.json({
      success: true,
      appointment: updatedAppointment[0],
    });
  } catch (error) {
    console.error("Error updating appointment:", error);
    return NextResponse.json(
      { error: "Failed to update appointment" },
      { status: 500 }
    );
  }
}

// DELETE - Cancel/Delete appointment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const appointmentId = parseInt(id);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: "Invalid appointment ID" },
        { status: 400 }
      );
    }

    // Check if appointment exists
    const existingAppointment = await db
      .select()
      .from(appointments)
      .where(eq(appointments.appointmentId, appointmentId))
      .limit(1);

    if (existingAppointment.length === 0) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    // Soft delete by updating status to cancelled
    const cancelledAppointment = await db
      .update(appointments)
      .set({
        status: "cancelled",
        updatedAt: new Date(),
      })
      .where(eq(appointments.appointmentId, appointmentId))
      .returning();

    return NextResponse.json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment: cancelledAppointment[0],
    });
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    return NextResponse.json(
      { error: "Failed to cancel appointment" },
      { status: 500 }
    );
  }
}