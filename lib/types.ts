export interface Visit {
  date: string;
  reason: string;
  doctor: string;
  notes?: string;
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
  medicalHistory: string;
  currentSymptoms: string;
  lastVisit: string;
  nextAppointment?: string;
  recentVisits: Visit[];
}
