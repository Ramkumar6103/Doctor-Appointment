// FullCalendarView.tsx — Healthcare Theme with Day/Week/Month Views & Modal
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Appointment {
  date: string;
  patientName: string;
  doctor: string;
  status: "completed" | "upcoming" | "cancelled";
}

interface FullCalendarViewProps {
  appointments: Appointment[];
  onSelectAppointment: (appointment: Appointment) => void;
}

export default function FullCalendarView({
  appointments,
  onSelectAppointment,
}: FullCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const getDaysInMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  const appointmentsByDate = appointments.reduce((acc, apt) => {
    const dateKey = new Date(apt.date).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(apt);
    return acc;
  }, {} as Record<string, Appointment[]>);

  const goToPrev = () => {
    if (view === "month") {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
      );
    } else if (view === "week") {
      setCurrentDate(new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000));
    } else {
      setCurrentDate(new Date(currentDate.getTime() - 24 * 60 * 60 * 1000));
    }
  };

  const goToNext = () => {
    if (view === "month") {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
      );
    } else if (view === "week") {
      setCurrentDate(new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000));
    } else {
      setCurrentDate(new Date(currentDate.getTime() + 24 * 60 * 60 * 1000));
    }
  };

  const getWeekDays = (date: Date) => {
    const day = date.getDay();
    const diff = date.getDate() - day;
    const sunday = new Date(date.getFullYear(), date.getMonth(), diff);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      return d;
    });
  };

  const weekDays = getWeekDays(currentDate);

  const todayKey = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });

  return (
    <Card className="bg-white shadow-md rounded-xl border border-blue-100">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-primary">
            {view === "day"
              ? currentDate.toLocaleDateString("default", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              : view === "week"
              ? `Week of ${weekDays[0].toLocaleDateString("default", {
                  month: "short",
                  day: "numeric",
                })} - ${weekDays[6].toLocaleDateString("default", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}`
              : monthName}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrev}
              className="bg-blue-50 text-black border-blue-200"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToNext}
              className="bg-blue-50 text-blue-700 border-blue-200"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* View Switch */}
        <div className="flex justify-center gap-2 mb-4">
          <Button
            size="sm"
            variant={view === "month" ? "default" : "outline"}
            onClick={() => setView("month")}
          >
            Month
          </Button>
          <Button
            size="sm"
            variant={view === "week" ? "default" : "outline"}
            onClick={() => setView("week")}
          >
            Week
          </Button>
          <Button
            size="sm"
            variant={view === "day" ? "default" : "outline"}
            onClick={() => setView("day")}
          >
            Day
          </Button>
        </div>

        {/* Weekday Header */}
        {view !== "day" && (
          <div className="grid grid-cols-7 text-center font-semibold text-black text-xs mb-2 opacity-80">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
        )}

        {/* Month View */}
        {view === "month" && (
          <div className="grid grid-cols-7 gap-1">
            {emptyDays.map((_, i) => (
              <div key={i} className="h-20" />
            ))}

            {days.map((day) => {
              const dateKey = `${String(currentDate.getMonth() + 1).padStart(
                2,
                "0"
              )}/${String(day).padStart(2, "0")}/${currentDate.getFullYear()}`;
              const isToday = dateKey === todayKey;
              const dayAppointments = appointmentsByDate[dateKey] || [];

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`h-20 p-1 rounded-lg cursor-pointer border text-sm transition-all flex flex-col gap-1 
                  ${
                    isToday
                      ? "bg-blue-50 border-blue-400 ring-2 ring-blue-300 font-bold"
                      : "bg-white border-blue-200 hover:bg-blue-100"
                  }`}
                >
                  <div className="flex justify-between">
                    <span
                      className={`${isToday ? "text-black" : "text-black"}`}
                    >
                      {day}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 overflow-hidden">
                    {dayAppointments.slice(0, 2).map((apt, i) => (
                      <div
                        key={i}
                        className={`text-[10px] font-medium px-1 py-0.5 rounded truncate text-center
                        ${
                          apt.status === "completed"
                            ? "bg-blue-200 text-blue-500"
                            : apt.status === "upcoming"
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800"
                        }`}
                      >
                        {apt.patientName}
                      </div>
                    ))}
                    {dayAppointments.length > 2 && (
                      <div className="text-[10px] text-blue-600">
                        +{dayAppointments.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Week View */}
        {view === "week" && (
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((date, idx) => {
              const dateKey = date.toLocaleDateString("en-US", {
                month: "2-digit",
                day: "2-digit",
                year: "numeric",
              });
              const isToday = dateKey === todayKey;
              const dayAppointments = appointmentsByDate[dateKey] || [];

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`h-32 p-2 rounded-lg cursor-pointer border text-sm transition-all flex flex-col gap-1 
                  ${
                    isToday
                      ? "bg-blue-50 border-blue-400 ring-2 ring-blue-300 font-bold"
                      : "bg-white border-blue-200 hover:bg-blue-100"
                  }`}
                >
                  <div className="text-center mb-2">
                    <div className="text-xs opacity-70">
                      {date.toLocaleDateString("default", { weekday: "short" })}
                    </div>
                    <div className={`text-lg ${isToday ? "text-black" : ""}`}>
                      {date.getDate()}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 overflow-y-auto">
                    {dayAppointments.map((apt, i) => (
                      <div
                        key={i}
                        className={`text-[10px] font-medium px-1 py-0.5 rounded truncate
                        ${
                          apt.status === "completed"
                            ? "bg-blue-200 text-blue-500"
                            : apt.status === "upcoming"
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800"
                        }`}
                      >
                        {apt.patientName}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Day View */}
        {view === "day" && (
          <div className="space-y-3">
            {(() => {
              const dateKey = currentDate.toLocaleDateString("en-US", {
                month: "2-digit",
                day: "2-digit",
                year: "numeric",
              });
              const dayAppointments = appointmentsByDate[dateKey] || [];

              return dayAppointments.length > 0 ? (
                dayAppointments.map((apt, i) => (
                  <div
                    key={i}
                    onClick={() => onSelectAppointment(apt)}
                    className="p-4 border rounded-lg bg-white hover:bg-blue-50 cursor-pointer transition-all border-blue-200"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-lg text-black">
                        {apt.patientName}
                      </div>
                      <div
                        className={`px-2 py-1 rounded text-xs font-medium
                        ${
                          apt.status === "completed"
                            ? "bg-blue-200 text-blue-500"
                            : apt.status === "upcoming"
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800"
                        }`}
                      >
                        {apt.status}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      Doctor: {apt.doctor}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(apt.date).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No appointments scheduled for this day
                </div>
              );
            })()}
          </div>
        )}

        {/* Modal */}
        <Dialog
          open={!!selectedDate}
          onOpenChange={() => setSelectedDate(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-primary font-bold">
                Appointments on {selectedDate}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-2 mt-2">
              {(appointmentsByDate[selectedDate || ""] || []).map((apt, i) => (
                <div key={i} className="p-2 border rounded-md bg-blue-50">
                  <div className="font-semibold text-black">
                    {apt.patientName}
                  </div>
                  <div className="text-xs text-gray-600">
                    Doctor: {apt.doctor}
                  </div>
                  <div className="text-xs font-medium capitalize">
                    Status: {apt.status}
                  </div>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
