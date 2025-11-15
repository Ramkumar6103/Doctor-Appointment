"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import type { Patient, Visit } from "@/types";

interface AppointmentCalendarProps {
  patient: Patient;
}

export default function AppointmentCalendar({
  patient,
}: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 9, 30));
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const appointmentMap = new Map<
    string,
    { visit: Visit; isPast: boolean }[]
  >();

  // Safely handle recentVisits
  const recentVisits = patient.recentVisits || [];
  recentVisits.forEach((visit: Visit) => {
    const dateKey = visit.visitDate;
    const visitDate = new Date(visit.visitDate);
    visitDate.setHours(0, 0, 0, 0);
    const isPast = visitDate < today;
    if (!appointmentMap.has(dateKey)) {
      appointmentMap.set(dateKey, []);
    }
    appointmentMap.get(dateKey)?.push({ visit, isPast });
  });

  if (patient.nextAppointment) {
    const dateKey = patient.nextAppointment;
    if (!appointmentMap.has(dateKey)) {
      appointmentMap.set(dateKey, []);
    }
    const upcomingDate = new Date(patient.nextAppointment);
    upcomingDate.setHours(0, 0, 0, 0);
    appointmentMap.get(dateKey)?.push({
      visit: {
        visitDate: patient.nextAppointment,
        reason: "Scheduled Appointment",
        doctor: "TBD",
        notes: "Upcoming appointment",
      } as Visit,
      isPast: false,
    });
  }

  const hasAppointment = (day: number): boolean => {
    const dateStr = `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return appointmentMap.has(dateStr);
  };

  const getAppointmentsForDate = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return appointmentMap.get(dateStr) || [];
  };

  const isUpcomingDate = (day: number): boolean => {
    const dateStr = `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const appointments = appointmentMap.get(dateStr) || [];
    return appointments.some((apt) => !apt.isPast);
  };

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    );
  };

  return (
    <div className="space-y-4">
      {/* Calendar Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Calendar</CardTitle>
            <Calendar className="w-5 h-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrevMonth}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="font-semibold text-foreground">{monthName}</h3>
            <button
              onClick={handleNextMonth}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-2">
            {emptyDays.map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {days.map((day) => {
              const dateStr = `${currentDate.getFullYear()}-${String(
                currentDate.getMonth() + 1
              ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isAppointmentDay = hasAppointment(day);
              const appointments = getAppointmentsForDate(day);
              const hasUpcoming = isUpcomingDate(day);

              return (
                <div
                  key={day}
                  className="relative"
                  onMouseEnter={() =>
                    isAppointmentDay && setHoveredDate(dateStr)
                  }
                  onMouseLeave={() => setHoveredDate(null)}
                >
                  <div
                    className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all cursor-pointer ${isAppointmentDay
                      ? hasUpcoming
                        ? "bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-2 border-green-500 text-green-600 font-semibold hover:from-green-500/30 hover:to-emerald-600/30"
                        : "bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-2 border-blue-500 text-blue-600 font-semibold hover:from-blue-500/30 hover:to-purple-600/30"
                      : "hover:bg-muted"
                      }`}
                  >
                    {day}
                    {isAppointmentDay && (
                      <div
                        className={`absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 rounded-full ${hasUpcoming ? "bg-green-600" : "bg-purple-600"
                          }`}
                      />
                    )}
                  </div>

                  {hoveredDate === dateStr && appointments.length > 0 && (
                    <div className="absolute top-full left-0 mt-2 bg-background border border-border rounded-lg shadow-lg p-2 z-10 min-w-max">
                      {appointments.map((apt, idx) => (
                        <div key={idx} className="text-xs mb-1 last:mb-0">
                          <p className="font-semibold text-foreground">
                            {apt.visit.reason}
                          </p>
                          <p className="text-muted-foreground">
                            {apt.visit.doctor}
                          </p>
                          <p
                            className={`text-xs ${apt.isPast ? "text-blue-600" : "text-green-600"
                              }`}
                          >
                            {apt.isPast ? "Past" : "Upcoming"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Last Appointments Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Last Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentVisits.length > 0 ? (
              recentVisits.map((visit, index) => (
                <div
                  key={index}
                  className="p-3 bg-muted rounded-lg border border-border hover:border-primary/50 hover:bg-muted/80 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-foreground text-sm">
                        {visit.reason}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {visit.visitDate}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium">Doctor:</span> {visit.doctor}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No previous appointments
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
