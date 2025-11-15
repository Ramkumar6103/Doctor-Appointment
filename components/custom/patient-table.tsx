"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/types";
import { Calendar, Phone, Mail, Droplet } from "lucide-react";

interface PatientTableProps {
  patients: Patient[];
}

export default function PatientTable({ patients }: PatientTableProps) {
  const router = useRouter();

  const handleRowClick = (patientId: string) => {
    router.push(`/patient/${patientId}`);
  };

  const handleNewAppointment = (e: React.MouseEvent, patientId: string) => {
    e.stopPropagation();
    router.push(`/appointment?patientId=${patientId}`);
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Name
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Age
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Gender
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Blood Group
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Contact
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Last Visit
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Next Appointment
            </th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr
              key={patient.id}
              className="border-b border-border transition-colors hover:bg-muted/50 cursor-pointer"
              onClick={() => handleRowClick(patient.id)}
            >
              <td className="px-6 py-4 text-sm font-medium text-foreground">
                {patient.name}
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {patient.age}
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {patient.gender}
              </td>
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  <Droplet className="h-4 w-4 text-red-500" />
                  <span className="text-muted-foreground">
                    {patient.bloodGroup}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 text-sm">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span className="text-xs">{patient.contactNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="text-xs">{patient.email}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                }) : "No visits"}
              </td>
              <td className="px-6 py-4 text-sm">
                {patient.nextAppointment ? (
                  <div className="flex items-center gap-2 text-primary">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {new Date(patient.nextAppointment).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ) : (
                  <span className="text-muted-foreground text-xs">
                    No appointment
                  </span>
                )}
              </td>
              <td className="px-6 py-4 text-center">
                <Button
                  onClick={(e) => handleNewAppointment(e, patient.id)}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  + New Appointment
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
