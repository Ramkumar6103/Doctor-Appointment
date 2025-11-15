"use client"

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, Mail, Phone, Droplet, Plus } from "lucide-react";
import AddVisitDialog from "@/components/custom/add-visit-dialog";
import Link from "next/link";

export interface Visit {
  id: string;
  patientId: string;
  visitDate: string;
  reason: string;
  doctor: string;
  notes?: string | null;
}

export interface PatientProps {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  dateOfBirth: string;
  contactNumber: string;
  email: string;
  address: string;
  lastVisit: string;
  nextAppointment: string | null;
  visits: Visit[];
}

export default function PatientDetailClient({ patient: initialPatient }: { patient: PatientProps }) {
  const [patient, setPatient] = useState<PatientProps>(initialPatient);
  const [showAddVisit, setShowAddVisit] = useState(false);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const today = new Date();
  const lastVisits = patient.visits
    .filter((v) => new Date(v.visitDate) < today)
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/patient">
          <Button variant="outline" size="icon" className="rounded-full bg-transparent">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-primary">{patient.name}</h1>
        <div className="w-10" />
      </div>

      {/* Patient Information Section */}
      <Card className="mb-6 border-2 border-blue-200/50">
        <CardHeader>
          <CardTitle className="text-black text-2xl font-bold">Patient Information</CardTitle>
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
              <p className="text-lg font-semibold text-foreground">{formatDate(patient.dateOfBirth)}</p>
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
              <p className="text-lg font-semibold text-foreground">{formatDate(patient.lastVisit)}</p>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground font-medium mb-2">Address</p>
            <p className="text-foreground">{patient.address}</p>
          </div>
        </CardContent>
      </Card>

      {/* Add Visit Button */}
      <div className="flex justify-end mb-6">
        <Button onClick={() => setShowAddVisit(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Visit
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Last Appointments Section */}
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
                  <div key={visit.id} className="p-4 bg-linear-to-br from-blue-50 to-purple-50 rounded-lg border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-foreground">{visit.reason}</p>
                        <p className="text-sm text-muted-foreground mt-1">{formatDate(visit.visitDate)}</p>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-foreground mb-2">
                      <span className="text-muted-foreground">Doctor:</span> {visit.doctor}
                    </p>
                    <p className="text-sm text-muted-foreground bg-background/50 p-2 rounded">
                      <span className="font-medium text-foreground">Notes:</span> {visit.notes}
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
              {patient.nextAppointment ? (
                <div className="p-4 bg-linear-to-br from-green-50 to-emerald-50 rounded-lg border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                  <p className="font-semibold text-foreground">Scheduled Appointment</p>
                  <p className="text-lg font-bold text-green-600 mt-2">{formatDate(patient.nextAppointment)}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No upcoming appointments scheduled</p>
              )}
              <Link href={`/appointment?patientId=${patient.id}`}>
                <Button className="w-full bg-primary hover:bg-primary/90 text-white mt-4">Schedule New Appointment</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Visit Dialog */}
      <AddVisitDialog
        isOpen={showAddVisit}
        onClose={() => setShowAddVisit(false)}
        patientId={patient?.id}
        onSuccess={() => {
          setShowAddVisit(false);
          // refresh the page to pick up new visit
          window.location.reload();
        }}
      />
    </div>
  );
}
