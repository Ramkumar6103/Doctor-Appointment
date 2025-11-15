import { db } from "@/lib/db";
import { patients, visits, doctors } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // 1️⃣ Fetch all patients
    const patientList = await db.select().from(patients);

    // 2️⃣ For each patient, get their visits (and doctor info)
    const patientData = await Promise.all(
      patientList.map(async (p) => {
        const patientVisits = await db
          .select({
            visitId: visits.visitId,
            visitDate: visits.visitDate,
            reason: visits.reason,
            notes: visits.notes,
            doctor: doctors.name,
          })
          .from(visits)
          .leftJoin(doctors, eq(visits.doctorId, doctors.doctorId))
          .where(eq(visits.patientId, p.patientId))
          .orderBy(visits.visitDate); // chronological order

        return {
          id: p.patientId,
          name: p.name,
          age: p.age,
          gender: p.gender,
          bloodGroup: p.bloodGroup,
          contactNumber: p.contactNumber,
          email: p.email,
          address: p.address,
          dateOfBirth: p.dateOfBirth,
          lastVisit: p.lastVisit,
          nextAppointment: p.nextAppointment,
          recentVisits: patientVisits.map((v) => ({
            id: v.visitId,
            patientId: p.patientId,
            visitDate: v.visitDate,
            reason: v.reason,
            doctor: v.doctor,
            notes: v.notes,
          })),
        };
      })
    );

    return NextResponse.json(patientData);
  } catch (err) {
    console.error("Error fetching patients:", err);
    return NextResponse.json({ error: "Failed to fetch patient data" }, { status: 500 });
  }
}
