"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, Mail, Phone, Droplet, Plus, Loader } from "lucide-react";
import AddVisitDialog from "@/components/custom/add-visit-dialog";
import type { Patient, Visit } from "@/types";

interface PatientWithVisits extends Patient {
  visits: Visit[];
  appointments: Appointment[];
}

interface Appointment {
  appointmentId: number;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: string;
  type: string;
  notes?: string;
  doctor: {
    name: string;
    specialization?: string;
  };
}

interface PatientDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function PatientDetailPage({ params }: PatientDetailPageProps) {
  const [showAddVisit, setShowAddVisit] = useState(false);
  const [patient, setPatient] = useState<PatientWithVisits | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { id } = use(params);

  const fetchPatientData = async () => {
    try {
      setLoading(true);

      // Fetch patient details
      const patientResponse = await fetch(`/api/patients/${id}`, {
        credentials: 'include'
      });

      if (!patientResponse.ok) {
        if (patientResponse.status === 404) {
          router.push("/patient");
          return;
        }
        throw new Error('Failed to fetch patient: ' + patientResponse.status);
      }

      const patientData = await patientResponse.json();

      // Fetch patient visits
      const visitsResponse = await fetch(`/api/patients/${id}/visits`, {
        credentials: 'include'
      });
      let visitsData = [];

      if (visitsResponse.ok) {
        visitsData = await visitsResponse.json();
      }

      // Fetch patient appointments
      const appointmentsResponse = await fetch(`/api/appointments?patientId=${id}`, {
        credentials: 'include'
      });
      let appointmentsData = [];

      if (appointmentsResponse.ok) {
        appointmentsData = await appointmentsResponse.json();
      }

      // Combine patient data with visits and appointments
      setPatient({
        ...patientData,
        visits: Array.isArray(visitsData) ? visitsData : [],
        appointments: Array.isArray(appointmentsData) ? appointmentsData : [],
      });
    } catch (error) {
      setPatient(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPatientData();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">Patient not found</p>
          <Link href="/patient">
            <Button>Back to Patients</Button>
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison

  const lastVisits = patient.visits
    .filter((v: Visit) => new Date(v.visitDate) <= today)
    .sort((a: Visit, b: Visit) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  // Filter previous appointments (completed or past appointments)
  const previousAppointments = (patient.appointments || [])
    .filter((apt: Appointment) => {
      const appointmentDate = new Date(apt.appointmentDate);
      appointmentDate.setHours(0, 0, 0, 0);
      return appointmentDate < today || apt.status === 'completed';
    })
    .sort((a: Appointment, b: Appointment) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());

  // Filter upcoming appointments (including today)
  const upcomingAppointments = (patient.appointments || [])
    .filter((apt: Appointment) => {
      const appointmentDate = new Date(apt.appointmentDate);
      appointmentDate.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison
      return appointmentDate >= today && apt.status !== 'cancelled';
    })
    .sort((a: Appointment, b: Appointment) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/patient">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full bg-transparent"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-primary">{patient.name}</h1>
          <div className="w-10" />
        </div>

        {/* Patient Information Section */}
        <Card className="mb-6 border-2 border-blue-200/50">
          <CardHeader>
            <CardTitle className="text-black text-2xl font-bold">
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0.5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Patient ID</p>
                <p className="text-lg font-semibold text-foreground">{patient.id}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Age</p>
                <p className="text-lg font-semibold text-foreground">{patient.age} years</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Gender</p>
                <p className="text-lg font-semibold text-foreground">{patient.gender}</p>
              </div>
              <div className="space-y-1 flex items-start gap-2">
                <div className="mt-4">
                  <Droplet className="w-5 h-5 text-red-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">Blood Group</p>
                  <p className="text-lg font-semibold text-foreground">{patient.bloodGroup}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Date of Birth</p>
                <p className="text-lg font-semibold text-foreground">
                  {formatDate(patient.dateOfBirth)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Contact Number</p>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-500" />
                  <p className="text-lg font-semibold text-foreground">{patient.contactNumber}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Email</p>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <p className="text-lg font-semibold text-foreground truncate">{patient.email}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">Last Visit</p>
                <p className="text-lg font-semibold text-foreground">
                  {formatDate(patient.lastVisit)}
                </p>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-sm text-muted-foreground font-medium mb-2">Address</p>
              <p className="text-foreground">{patient.address}</p>
            </div>
          </CardContent>
        </Card>

        {/* Add Visit Button */}
        <div className="flex justify-end mb-6 gap-2">
          <Button
            onClick={fetchPatientData}
            variant="outline"
            className="flex items-center gap-2"
          >
            Refresh Data
          </Button>
          <Button
            onClick={() => setShowAddVisit(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Visit
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Previous Appointments Section */}
          <Card className="border-2 border-blue-200/50">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Previous Appointments
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0.5">
              <div className="space-y-4">
                {lastVisits.length > 0 ? (
                  lastVisits.map((visit) => (
                    <div
                      key={visit.id}
                      className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-l-4 border-l-blue-500 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-foreground">{visit.reason}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {formatDate(visit.visitDate)}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-foreground mb-2">
                        <span className="text-muted-foreground">Doctor:</span>{" "}
                        {visit.doctor}
                      </p>
                      <p className="text-sm text-muted-foreground bg-background/50 p-2 rounded">
                        <span className="font-medium text-foreground">Notes:</span>{" "}
                        {visit.notes || "No notes"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No previous appointments</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Appointments Section */}
          <Card className="border-2 border-green-200/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Calendar className="w-5 h-5" />
                Upcoming Appointments
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0.5">
              <div className="space-y-4">
                {upcomingAppointments.length > 0 ? (
                  upcomingAppointments.map((appointment) => (
                    <div
                      key={appointment.appointmentId}
                      className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-l-4 border-l-green-500 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-foreground">{appointment.reason}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {formatDate(appointment.appointmentDate)} at {appointment.appointmentTime}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${appointment.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                          {appointment.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-foreground mb-2">
                        <span className="text-muted-foreground">Doctor:</span>{" "}
                        {appointment.doctor.name}
                      </p>
                      {appointment.doctor.specialization && (
                        <p className="text-xs text-muted-foreground mb-2">
                          {appointment.doctor.specialization}
                        </p>
                      )}
                      {appointment.notes && (
                        <p className="text-sm text-muted-foreground bg-background/50 p-2 rounded">
                          <span className="font-medium text-foreground">Notes:</span>{" "}
                          {appointment.notes}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No upcoming appointments scheduled
                  </p>
                )}
                <Link href={`/appointment?patientId=${patient.id}`}>
                  <Button className="w-full bg-primary hover:bg-primary/90 text-white mt-4">
                    Schedule New Appointment
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Visit Dialog */}
      <AddVisitDialog
        isOpen={showAddVisit}
        onClose={() => setShowAddVisit(false)}
        patientId={patient?.id}
        onSuccess={() => {
          setShowAddVisit(false);
          // Refresh patient data
          fetchPatientData();
        }}
      />
    </div>
  );
}