"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Patient, Visit } from "@/types";
import { Calendar, Phone, Mail, Droplet } from "lucide-react";

interface PatientCardProps {
  patient: Patient;
}

export default function PatientCard({ patient }: PatientCardProps) {
  const router = useRouter();

  const handleCardClick = () => {
    router.push(`/patient/${patient.id}`);
  };

  const handleNewAppointment = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/appointment?patientId=${patient.id}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card
      className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105 hover:border-primary/50 bg-card cursor-pointer"
      onClick={handleCardClick}
    >
      {/* <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" /> */}

      {/* New Appointment Button - Top Right */}
      <div className="absolute top-4 right-4 z-40">
        <Button
          onClick={handleNewAppointment}
          size="sm"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-all duration-200 group-hover:shadow-lg z-20 relative"
        >
          + New Appointment
        </Button>
      </div>

      <CardHeader className="relative z-10">
        <div className="flex items-start justify-between pr-32">
          <div>
            <CardTitle className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
              {patient.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              ID: {patient.id}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 relative z-10">
        {/* Patient Meta Information */}
        <div className="grid grid-cols-2 gap-3 pb-4 border-b border-border">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Age</p>
            <p className="text-sm font-semibold text-foreground">
              {patient.age} years
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Gender</p>
            <p className="text-sm font-semibold text-foreground">
              {patient.gender}
            </p>
          </div>
          <div className="space-y-1 flex items-center gap-2">
            <Droplet className="w-4 h-4 text-destructive" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">
                Blood Group
              </p>
              <p className="text-sm font-semibold text-foreground">
                {patient.bloodGroup}
              </p>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">
              Last Visit
            </p>
            <p className="text-sm font-semibold text-foreground">
              {formatDate(patient.lastVisit)}
            </p>
          </div>
        </div>

        {/* Recent Visits */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            Recent Visits
          </p>
          <div className="space-y-2 max-h-32 overflow-y-auto hide-scrollbar">
            {patient.recentVisits && patient.recentVisits.length > 0 ? (
              patient.recentVisits.slice(0, 3).map((visit: Visit) => (
                <div
                  key={visit.id || `visit-${visit.visitDate}-${visit.reason}`}
                  className="p-2 bg-muted/50 rounded-md border border-border/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-foreground">
                        {visit.reason}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {visit.doctor}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(visit.visitDate)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">No recent visits</p>
            )}
          </div>
        </div>

        {/* Next Appointment Status */}
        {patient.nextAppointment && (
          <div className="mt-3 p-2 bg-primary/10 border border-primary/20 rounded-md flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-xs text-foreground">
              Next appointment:{" "}
              <span className="font-semibold">
                {formatDate(patient.nextAppointment)}
              </span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
