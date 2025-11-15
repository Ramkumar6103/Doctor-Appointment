// API Service functions for patients and visits

interface PatientData {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  contactNumber: string;
  email: string;
  address: string;
  dateOfBirth: string;
  lastVisit?: string;
  nextAppointment?: string;
  medicalHistory?: string;
  currentSymptoms?: string;
}

export const patientService = {
  // Create new patient
  async createPatient(data: PatientData) {
    try {
      // Generate a new patient ID (P followed by 3 digits)
      const patientId = `P${Math.floor(Math.random() * 900 + 100)}`;
      
      const response = await fetch(`/api/patients/${patientId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create patient');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  // Get patient by ID
  async getPatientById(id: string) {
    const response = await fetch(`/api/patients/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch patient');
    }
    return response.json();
  },
};