"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import PatientCard from "@/components/custom/patient-card";
import PatientTable from "@/components/custom/patient-table";
import PatientForm from "@/components/custom/PatientRegistrationForm";
import { Grid3x3, List, Search, X, Loader } from "lucide-react";
import type { Patient } from "@/types";

export default function PatientPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPatientsWithAppointments = async () => {
      try {
        setIsLoading(true);
        
        // Fetch patients
        const patientsRes = await fetch("/api/patients", {
          credentials: 'include'
        });
        if (!patientsRes.ok) {
          throw new Error("Failed to fetch patients");
        }
        const patientsData = await patientsRes.json();
        
        // Fetch appointments
        const appointmentsRes = await fetch("/api/appointments", {
          credentials: 'include'
        });
        const appointmentsData = appointmentsRes.ok ? await appointmentsRes.json() : [];
        
        // Combine patients with their next appointments
        const patientsWithAppointments = patientsData.map((patient: Patient) => {
          // Find upcoming appointments for this patient
          const patientAppointments = appointmentsData.filter((apt: { patientId: string; status: string; appointmentDate: string }) => 
            apt.patientId === patient.id && 
            apt.status !== 'cancelled' &&
            new Date(apt.appointmentDate) >= new Date()
          );
          
          // Sort by date and get the next appointment
          patientAppointments.sort((a: { appointmentDate: string }, b: { appointmentDate: string }) => 
            new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime()
          );
          
          const nextAppointment = patientAppointments.length > 0 
            ? patientAppointments[0].appointmentDate 
            : null;
          
          return {
            ...patient,
            nextAppointment
          };
        });
        
        setPatients(patientsWithAppointments);
      } catch (error) {
        console.error("Error fetching patients and appointments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatientsWithAppointments();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.contactNumber.includes(searchTerm) ||
    patient.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-primary">
            Patient&apos;s Information
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and view patient details
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsOpen(true)}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
          >
            + Add Patient
          </Button>
        </div>
      </div>

      <div className="flex justify-between mb-4">
        <div className="w-100 relative">
          <div className="relative flex items-center">
            <Search className="absolute left-3 h-5 w-5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name, email, phone, or patient ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2 border border-input rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 h-5 w-5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          {searchTerm && (
            <p className="text-sm text-muted-foreground mt-2">
              Found {filteredPatients.length} patient
              {filteredPatients.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        <div>
          <div className="flex gap-2 bg-muted rounded-lg">
            <Button
              onClick={() => setViewMode("grid")}
              size="sm"
              variant={viewMode === "grid" ? "default" : "ghost"}
              className="flex items-center gap-2"
            >
              <Grid3x3 className="h-4 w-4" />
              Grid
            </Button>
            <Button
              onClick={() => setViewMode("table")}
              size="sm"
              variant={viewMode === "table" ? "default" : "ghost"}
              className="flex items-center gap-2"
            >
              <List className="h-4 w-4" />
              Table
            </Button>
          </div>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPatients.length > 0 ? (
            filteredPatients.map((patient) => (
              <PatientCard key={patient.id} patient={patient} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground text-lg">
                No patients found matching &quot;{searchTerm}&quot;
              </p>
            </div>
          )}
        </div>
      ) : (
        <>
          {filteredPatients.length > 0 ? (
            <PatientTable patients={filteredPatients} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                No patients found matching &quot;{searchTerm}&quot;
              </p>
            </div>
          )}
        </>
      )}

      {/* Modal component */}
      <PatientForm isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}