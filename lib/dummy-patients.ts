export interface Appointment {
  date: string
  reason: string
  doctor: string
  notes: string
}

export interface Patient {
  id: string
  name: string
  age: number
  gender: string
  bloodGroup: string
  contactNumber: string
  email: string
  address: string
  dateOfBirth: string
  lastVisit: string
  nextAppointment: string | null
  recentVisits: Appointment[]
}

export const dummyPatients: Patient[] = [
  {
    id: "P001",
    name: "John Doe",
    age: 45,
    gender: "Male",
    bloodGroup: "O+",
    contactNumber: "+1 (555) 123-4567",
    email: "john.doe@email.com",
    address: "123 Main Street, Springfield, IL 62701",
    dateOfBirth: "1979-05-15",
    lastVisit: "2025-10-15",
    nextAppointment: "2025-11-05",
    recentVisits: [
      {
        date: "2025-10-15",
        reason: "General Checkup",
        doctor: "Dr. Sarah Smith",
        notes: "Patient in good health. BP 120/80, HR 72. Continue current medications.",
      },
      {
        date: "2025-09-20",
        reason: "Blood Pressure Monitoring",
        doctor: "Dr. Michael Johnson",
        notes: "BP slightly elevated. Advised to reduce salt intake and exercise regularly.",
      },
      {
        date: "2025-08-10",
        reason: "Annual Physical",
        doctor: "Dr. Sarah Smith",
        notes: "All vitals normal. Cholesterol levels acceptable. No concerns noted.",
      },
      {
        date: "2025-07-05",
        reason: "Follow-up Consultation",
        doctor: "Dr. Sarah Smith",
        notes: "Patient responding well to treatment. Schedule next visit in 3 months.",
      },
    ],
  },
  {
    id: "P002",
    name: "Jane Smith",
    age: 32,
    gender: "Female",
    bloodGroup: "A+",
    contactNumber: "+1 (555) 234-5678",
    email: "jane.smith@email.com",
    address: "456 Oak Avenue, Chicago, IL 60611",
    dateOfBirth: "1992-08-22",
    lastVisit: "2025-10-20",
    nextAppointment: "2025-11-10",
    recentVisits: [
      {
        date: "2025-10-20",
        reason: "Dental Consultation",
        doctor: "Dr. Emily Brown",
        notes: "Routine cleaning completed. Minor plaque buildup. Recommended flossing daily.",
      },
      {
        date: "2025-09-15",
        reason: "Eye Checkup",
        doctor: "Dr. Robert Wilson",
        notes: "Vision 20/20. No prescription changes needed. Continue current routine.",
      },
      {
        date: "2025-08-05",
        reason: "Vaccination",
        doctor: "Dr. Sarah Smith",
        notes: "Flu vaccine administered. No adverse reactions. Book next year's appointment.",
      },
      {
        date: "2025-06-30",
        reason: "General Checkup",
        doctor: "Dr. Sarah Smith",
        notes: "All tests normal. Patient in excellent health. No medical concerns.",
      },
    ],
  },
  {
    id: "P003",
    name: "Robert Johnson",
    age: 58,
    gender: "Male",
    bloodGroup: "B+",
    contactNumber: "+1 (555) 345-6789",
    email: "robert.johnson@email.com",
    address: "789 Pine Road, Houston, TX 77001",
    dateOfBirth: "1967-03-10",
    lastVisit: "2025-10-10",
    nextAppointment: null,
    recentVisits: [
      {
        date: "2025-10-10",
        reason: "Cardiology Checkup",
        doctor: "Dr. James Lee",
        notes: "ECG shows normal sinus rhythm. Heart rate stable. Continue current medication.",
      },
      {
        date: "2025-09-05",
        reason: "Lab Tests",
        doctor: "Dr. Michael Johnson",
        notes: "All blood work results within normal range. No abnormalities detected.",
      },
      {
        date: "2025-07-20",
        reason: "Follow-up Consultation",
        doctor: "Dr. James Lee",
        notes: "Patient is managing conditions well. Adjust exercise routine as tolerated.",
      },
    ],
  },
  {
    id: "P004",
    name: "Maria Garcia",
    age: 28,
    gender: "Female",
    bloodGroup: "AB-",
    contactNumber: "+1 (555) 456-7890",
    email: "maria.garcia@email.com",
    address: "321 Elm Street, Los Angeles, CA 90001",
    dateOfBirth: "1997-11-18",
    lastVisit: "2025-10-18",
    nextAppointment: "2025-11-08",
    recentVisits: [
      {
        date: "2025-10-18",
        reason: "Skin Consultation",
        doctor: "Dr. Lisa Anderson",
        notes: "Prescribed topical cream for minor dermatitis. Follow-up in 2 weeks.",
      },
      {
        date: "2025-09-10",
        reason: "Allergy Testing",
        doctor: "Dr. Emily Brown",
        notes: "Allergic to pollen and dust. Recommended antihistamine as needed.",
      },
      {
        date: "2025-08-15",
        reason: "General Checkup",
        doctor: "Dr. Sarah Smith",
        notes: "Patient reports feeling well. No health concerns. Continue current lifestyle.",
      },
    ],
  },
]
