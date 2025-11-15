"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Patient } from "@/types";
import { Calendar } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface AppointmentFormProps {
  patient: Patient;
}

export default function AppointmentForm({ patient }: AppointmentFormProps) {
  const router = useRouter();
  const { doctor } = useAuth();
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    reason: "",
    notes: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!formData.date || !formData.time || !formData.reason) {
      alert("Please fill in all required fields");
      return;
    }

    if (!doctor?.doctorId) {
      alert("Doctor information not found. Please log in again.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/appointments', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify({
          patientId: patient.id,
          doctorId: doctor.doctorId,
          appointmentDate: formData.date,
          appointmentTime: formData.time,
          reason: formData.reason,
          notes: formData.notes,
          type: "consultation",
          duration: 30,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to schedule appointment");
      }

      alert("Appointment scheduled successfully!");
      // Refresh the page to update appointment data
      window.location.href = `/patient/${patient.id}`;
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to schedule appointment");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left: Title */}
          <div className="flex-1">
            <CardTitle className="text-primary font-bold text-xl md:text-2xl">
              New Appointment for {patient.name}
            </CardTitle>
          </div>

          {/* Right: Next Appointment Card */}
          {patient.nextAppointment && (
            <Card className="flex p-4 border-green-500/50 bg-gradient-to-br from-green-500/5 to-emerald-600/5 w-full md:w-[300px] shadow-sm">
              <CardContent className="flex items-center gap-4 px-2 pt-0 w-full">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-green-600" />
                  <CardTitle className="text-sm text-green-600 font-medium leading-none">
                    Next Appointment:
                  </CardTitle>
                </div>

                <p className="text-sm font-semibold text-foreground leading-tight m-0">
                  {new Date(patient.nextAppointment).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }
                  )}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Patient Summary */}
        <div className="p-4 bg-muted rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-3">
            Patient Summary
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Patient ID</p>
              <p className="font-semibold text-foreground">{patient.id}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Age</p>
              <p className="font-semibold text-foreground">
                {patient.age} years
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Blood Group</p>
              <p className="font-semibold text-foreground">
                {patient.bloodGroup}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Contact</p>
              <p className="font-semibold text-foreground">
                {patient.contactNumber}
              </p>
            </div>
          </div>
        </div>

        {/* Appointment Form */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Appointment Date <span className="text-destructive">*</span>
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Appointment Time <span className="text-destructive">*</span>
            </label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Reason for Visit <span className="text-destructive">*</span>
            </label>
            <textarea
              name="reason"
              placeholder="Enter the reason for appointment"
              value={formData.reason}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Additional Notes
            </label>
            <textarea
              name="notes"
              placeholder="Enter any additional notes (optional)"
              value={formData.notes}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          {doctor && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Scheduling as:</span> Dr. {doctor.name}
              </p>
              {doctor.specialization && (
                <p className="text-xs text-blue-600 mt-1">
                  {doctor.specialization}
                </p>
              )}
            </div>
          )}


        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 border-t border-gray-200 bg-white rounded-b-2xl shrink-0">
          <Button variant="outline" onClick={() => router.push("/patient")}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? "Scheduling..." : "Schedule Appointment"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
