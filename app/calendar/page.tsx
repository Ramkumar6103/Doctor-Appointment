"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FullCalendarView from "@/components/custom/full-calendar-view";
import type { Patient } from "@/lib/types";

interface AppointmentDetail {
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  doctor: string;
  reason: string;
  notes?: string;
  status: "completed" | "upcoming" | "cancelled";
}

export default function CalendarPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDetail[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<
    AppointmentDetail[]
  >([]);
  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentDetail | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [doctorFilter, setDoctorFilter] = useState<string>("all");
  const [doctors, setDoctors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/patients");
        const patientsData: Patient[] = await response.json();
        setPatients(patientsData);

        // Extract all appointments
        const allAppointments: AppointmentDetail[] = [];
        const doctorSet = new Set<string>();

        patientsData.forEach((patient) => {
          // Add recent visits as past appointments
          patient.recentVisits.forEach((visit) => {
            doctorSet.add(visit.doctor);
            allAppointments.push({
              patientId: patient.id,
              patientName: patient.name,
              date: visit.date,
              time: new Date(visit.date).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }),
              doctor: visit.doctor,
              reason: visit.reason,
              notes: visit.notes,
              status: "completed",
            });
          });

          // Add next appointment
          if (patient.nextAppointment) {
            const doctor = patient.recentVisits[0]?.doctor || "Dr. Unassigned";
            doctorSet.add(doctor);
            allAppointments.push({
              patientId: patient.id,
              patientName: patient.name,
              date: patient.nextAppointment,
              time: new Date(patient.nextAppointment).toLocaleTimeString(
                "en-US",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                }
              ),
              doctor: doctor,
              reason: patient.recentVisits[0]?.reason || "General Checkup",
              notes: patient.recentVisits[0]?.notes,
              status: "upcoming",
            });
          }
        });

        setAppointments(allAppointments);
        setDoctors(Array.from(doctorSet).sort());
        setFilteredAppointments(allAppointments);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let filtered = appointments;

    if (statusFilter !== "all") {
      filtered = filtered.filter((apt) => apt.status === statusFilter);
    }

    if (doctorFilter !== "all") {
      filtered = filtered.filter((apt) => apt.doctor === doctorFilter);
    }

    setFilteredAppointments(filtered);
  }, [statusFilter, doctorFilter, appointments]);

  if (loading) {
    return <div className="p-6">Loading calendar...</div>;
  }

  return (
    <div className="p-6 min-h-screen bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl text-primary font-bold text-foreground">
            Appointment Calendar
          </h1>
          <p className="text-muted-foreground mt-2">
            View and manage all appointments
          </p>
        </div>

        {/* Filters
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Filter by Status
                </label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Filter by Doctor
                </label>
                <Select value={doctorFilter} onValueChange={setDoctorFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Doctors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Doctors</SelectItem>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor} value={doctor}>
                        {doctor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStatusFilter("all");
                    setDoctorFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredAppointments.length} appointment
              {filteredAppointments.length !== 1 ? "s" : ""}
            </div>
          </CardContent>
        </Card> */}

        {/* Calendar View */}
        <FullCalendarView
          appointments={filteredAppointments.map(apt => ({
            date: apt.date,
            patientName: apt.patientName,
            doctor: apt.doctor,
            status: apt.status
          }))}
          onSelectAppointment={(appointment) => {
            // Find the full appointment detail from the original array
            const fullAppointment = filteredAppointments.find(
              apt => apt.patientName === appointment.patientName &&
                apt.date === appointment.date &&
                apt.doctor === appointment.doctor
            );
            if (fullAppointment) {
              setSelectedAppointment(fullAppointment);
            }
          }}
        />

        {/* Appointments List */}
        <Card>
          <CardHeader>
            <CardTitle>Appointment Details</CardTitle>
            <CardDescription>
              Click on any appointment to view full details
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredAppointments.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredAppointments.map((apt, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedAppointment(apt)}
                    className="p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-foreground">
                          {apt.patientName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {apt.reason}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(apt.date).toLocaleDateString()} at{" "}
                          {apt.time} • {apt.doctor}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${apt.status === "completed"
                            ? "bg-primary/10 text-primary"
                            : apt.status === "upcoming"
                              ? "bg-green-500/10 text-green-700"
                              : "bg-destructive/10 text-destructive"
                          }`}
                      >
                        {apt.status.charAt(0).toUpperCase() +
                          apt.status.slice(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No appointments match your filters
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Appointment Detail Modal */}
      <Dialog
        open={!!selectedAppointment}
        onOpenChange={(open) => !open && setSelectedAppointment(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Patient Name</p>
                <p className="font-semibold text-foreground">
                  {selectedAppointment.patientName}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date & Time</p>
                <p className="font-semibold text-foreground">
                  {new Date(selectedAppointment.date).toLocaleDateString()} at{" "}
                  {selectedAppointment.time}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Doctor</p>
                <p className="font-semibold text-foreground">
                  {selectedAppointment.doctor}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reason</p>
                <p className="font-semibold text-foreground">
                  {selectedAppointment.reason}
                </p>
              </div>
              {selectedAppointment.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Doctor Notes</p>
                  <p className="font-semibold text-foreground">
                    {selectedAppointment.notes}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${selectedAppointment.status === "completed"
                      ? "bg-primary/10 text-primary"
                      : selectedAppointment.status === "upcoming"
                        ? "bg-green-500/10 text-green-700"
                        : "bg-destructive/10 text-destructive"
                    }`}
                >
                  {selectedAppointment.status.charAt(0).toUpperCase() +
                    selectedAppointment.status.slice(1)}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
