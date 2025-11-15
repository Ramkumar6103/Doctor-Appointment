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
import Link from "next/link";
import { Calendar } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Appointment {
  appointmentId: number;
  patientId: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: string;
  patient: {
    name: string;
    contactNumber: string;
    email: string;
  };
  doctor: {
    name: string;
    specialization?: string;
  };
}

interface DashboardStats {
  totalPatients: number;
  todaysAppointments: number;
  completedToday: number;
  upcomingAppointments: number;
}

export default function DashboardPage() {
  const { doctor } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    todaysAppointments: 0,
    completedToday: 0,
    upcomingAppointments: 0,
  });
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [nextAppointment, setNextAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!doctor?.doctorId) return;

      try {
        // Fetch appointments for this doctor
        const appointmentsResponse = await fetch(`/api/appointments?doctorId=${doctor.doctorId}`, {
          credentials: 'include'
        });

        if (!appointmentsResponse.ok) {
          throw new Error('Failed to fetch appointments');
        }

        const appointments: Appointment[] = await appointmentsResponse.json();

        // Fetch total patients count
        const patientsResponse = await fetch('/api/patients', {
          credentials: 'include'
        });
        const patients = patientsResponse.ok ? await patientsResponse.json() : [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todaysAppts: Appointment[] = [];
        const upcomingAppts: Appointment[] = [];
        let nextAppt: Appointment | null = null;

        appointments.forEach((appointment) => {
          const appointmentDate = new Date(appointment.appointmentDate);
          appointmentDate.setHours(0, 0, 0, 0);

          if (appointmentDate.getTime() === today.getTime()) {
            todaysAppts.push(appointment);
          } else if (appointmentDate > today && appointment.status !== 'cancelled') {
            upcomingAppts.push(appointment);
          }
        });

        // Sort upcoming appointments by date and get the next one
        upcomingAppts.sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());
        if (upcomingAppts.length > 0) {
          nextAppt = upcomingAppts[0];
        }

        setTodayAppointments(todaysAppts);
        setUpcomingAppointments(upcomingAppts.slice(0, 5));
        setNextAppointment(nextAppt);
        setStats({
          totalPatients: Array.isArray(patients) ? patients.length : 0,
          todaysAppointments: todaysAppts.length,
          completedToday: appointments.filter(a => a.status === 'completed').length,
          upcomingAppointments: upcomingAppts.length,
        });

        setLoading(false);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [doctor]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-muted rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-6 bg-white">
      <div className="max-w-7xl mx-auto space-y-8 bg-white" >
        <div>
          <h1 className="text-4xl font-bold text-foreground text-primary font-bold">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, Dr. {doctor?.name}! Here&apos;s your clinic overview.
          </p>
        </div>

        {/* Next Appointment Card */}
        {nextAppointment && (
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-700">
                    Next appointment: {new Date(nextAppointment.appointmentDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                  <p className="text-sm text-gray-600">
                    {nextAppointment.patient.name} at {nextAppointment.appointmentTime} - {nextAppointment.reason}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ✅ Updated Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            label="Total Patients"
            value={stats.totalPatients}
            color="blue"
          />
          <StatCard
            label="Today&apos;s Appointments"
            value={stats.todaysAppointments}
            color="cyan"
          />
          <StatCard
            label="Completed Today"
            value={stats.completedToday}
            color="green"
          />
          <StatCard
            label="Upcoming (Next 7 Days)"
            value={stats.upcomingAppointments}
            color="purple"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-primary font-bold">
                  Today&apos;s Appointments
                </CardTitle>
                <CardDescription>
                  {todayAppointments.length} appointments scheduled
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {todayAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {todayAppointments.map((appt, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">
                            {appt.patient.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {appt.reason}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            with Dr. {appt.doctor.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary text-lg">
                            {appt.appointmentTime}
                          </p>
                          <Link href={`/patient/${appt.patientId}`}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-2 bg-transparent"
                            >
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      No appointments scheduled for today
                    </p>
                    <Link href="/appointment">
                      <Button className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90">
                        Schedule Appointment
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-primary font-bold">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <Link href="/patient">
                <Button className="w-full mt-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  View All Patients
                </Button>
              </Link>
              <Link href="/appointment">
                <Button
                  variant="outline"
                  className="w-full mt-2 bg-transparent"
                >
                  Schedule New Appointment
                </Button>
              </Link>
              <Link href="/patient">
                <Button
                  variant="outline"
                  className="w-full mt-2 bg-transparent"
                >
                  Add New Patient
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-primary font-bold">
              Upcoming Appointments (Next 7 Days)
            </CardTitle>
            <CardDescription>
              {upcomingAppointments.length} appointments
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {upcomingAppointments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr className="text-muted-foreground text-left">
                      <th className="pb-3 font-semibold">Patient Name</th>
                      <th className="pb-3 font-semibold">Date & Time</th>
                      <th className="pb-3 font-semibold">Doctor</th>
                      <th className="pb-3 font-semibold">Reason</th>
                      <th className="pb-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingAppointments.map((appt, idx) => (
                      <tr
                        key={idx}
                        className="border-b hover:bg-muted/50 transition-colors"
                      >
                        <td className="py-4">{appt.patient.name}</td>
                        <td className="py-4">{new Date(appt.appointmentDate).toLocaleDateString()} at {appt.appointmentTime}</td>
                        <td className="py-4">Dr. {appt.doctor.name}</td>
                        <td className="py-4">{appt.reason}</td>
                        <td className="py-4 text-center">
                          <Link href={`/patient/${appt.patientId}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 hover:text-white"
                            >
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No upcoming appointments
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

/* ✅ Soft Pastel Medical Stat Cards */
function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "blue" | "cyan" | "green" | "purple";
}) {
  const colors = {
    blue: "bg-blue-100 text-blue-900 border border-blue-200",
    cyan: "bg-cyan-100 text-cyan-900 border border-cyan-200",
    green: "bg-green-100 text-green-900 border border-green-200",
    purple: "bg-purple-100 text-purple-900 border border-purple-200",
  };

  return (
    <div
      className={`${colors[color]} rounded-xl p-6 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all`}
    >
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-4xl font-bold mt-2">{value}</p>
    </div>
  );
}
