"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AppointmentForm from "@/components/custom/appointment-form";
import AppointmentCalendar from "@/components/custom/appointment-calendar";
import { ArrowLeft, Loader } from "lucide-react";
import { useEffect, useState } from "react";
import { Patient } from "@/types";

export default function AppointmentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const patientId = searchParams.get("patientId");

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!patientId) {
      setLoading(false);
      return;
    }
    const fetchPatientData = async () => {
      try {
        // Fetch patient details
        const patientRes = await fetch(`/api/patients/${patientId}`, {
          credentials: 'include'
        });
        if (!patientRes.ok) {
          setPatient(null);
          return;
        }
        const patientData = await patientRes.json();

        // Fetch patient visits
        const visitsRes = await fetch(`/api/patients/${patientId}/visits`, {
          credentials: 'include'
        });
        let visitsData = [];
        if (visitsRes.ok) {
          visitsData = await visitsRes.json();
        }

        // Fetch appointments to get next appointment
        const appointmentsRes = await fetch('/api/appointments', {
          credentials: 'include'
        });
        let nextAppointment = null;
        if (appointmentsRes.ok) {
          const appointmentsData = await appointmentsRes.json();
          const patientAppointments = appointmentsData.filter((apt: { patientId: string; status: string; appointmentDate: string }) => 
            apt.patientId === patientId && 
            apt.status !== 'cancelled' &&
            new Date(apt.appointmentDate) >= new Date()
          );
          
          patientAppointments.sort((a: { appointmentDate: string }, b: { appointmentDate: string }) => 
            new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime()
          );
          
          if (patientAppointments.length > 0) {
            nextAppointment = patientAppointments[0].appointmentDate;
          }
        }

        // Combine patient data with visits and next appointment
        setPatient({
          ...patientData,
          recentVisits: Array.isArray(visitsData) ? visitsData : [],
          nextAppointment
        });
      } catch (err) {
        console.error('Error fetching patient data:', err);
        setPatient(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPatientData();
  }, [patientId]);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Patient Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              The patient you&apos;re looking for doesn&apos;t exist.
            </p>
            <Button onClick={() => router.push("/patient")} className="w-full">
              Back to Patients
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-background to-muted/20 p-6">
      <Button
        variant="outline"
        onClick={() => router.push("/patient")}
        className="mb-6 gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Patients
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-2">
          <AppointmentForm patient={patient} />
        </div>

        {/* Right Column - Calendar and Appointments */}
        <div className="lg:col-span-1">
          <AppointmentCalendar patient={patient} />
        </div>
      </div>
    </div>
  );
}
