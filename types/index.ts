export interface Visit {
  id: string | number;
  patientId: string;
  visitDate: string;
  reason: string;
  doctor: string;
  notes?: string | null;
}

export interface Appointment {
  appointmentId: number;
  patientId: string;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  duration: number;
  status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no-show";
  type: "consultation" | "follow-up" | "emergency" | "routine";
  reason?: string;
  notes?: string;
  reminderSent: boolean;
  createdAt: string;
  updatedAt: string;
  // Populated from relations
  patient?: {
    name: string;
    contactNumber: string;
    email: string;
  };
  doctor?: {
    name: string;
    specialization: string;
  };
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  contactNumber: string;
  email: string;
  address: string;
  dateOfBirth: string;
  lastVisit: string;
  nextAppointment: string | null;
  recentVisits: Visit[];
}
