const { drizzle } = require('drizzle-orm/node-postgres');
const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

// Import schema - we'll use a simplified approach since importing TS is complex
const { sql } = require('drizzle-orm');

async function seedPatients() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool);

  try {
    console.log('🌱 Seeding sample patients...');

    // Insert sample patients
    const patients = [
      {
        patientId: 'P001',
        name: 'John Doe',
        age: 45,
        gender: 'Male',
        bloodGroup: 'O+',
        contactNumber: '+1 (555) 123-4567',
        email: 'john.doe@email.com',
        address: '123 Main Street, Springfield, IL 62701',
        dateOfBirth: '1979-05-15',
        lastVisit: '2024-10-15',
        nextAppointment: '2024-12-05',
      },
      {
        patientId: 'P002',
        name: 'Jane Smith',
        age: 32,
        gender: 'Female',
        bloodGroup: 'A+',
        contactNumber: '+1 (555) 234-5678',
        email: 'jane.smith@email.com',
        address: '456 Oak Avenue, Chicago, IL 60611',
        dateOfBirth: '1992-08-22',
        lastVisit: '2024-10-20',
        nextAppointment: '2024-12-10',
      },
      {
        patientId: 'P003',
        name: 'Robert Johnson',
        age: 58,
        gender: 'Male',
        bloodGroup: 'B+',
        contactNumber: '+1 (555) 345-6789',
        email: 'robert.johnson@email.com',
        address: '789 Pine Road, Houston, TX 77001',
        dateOfBirth: '1967-03-10',
        lastVisit: '2024-10-10',
        nextAppointment: null,
      },
      {
        patientId: 'P004',
        name: 'Maria Garcia',
        age: 28,
        gender: 'Female',
        bloodGroup: 'AB-',
        contactNumber: '+1 (555) 456-7890',
        email: 'maria.garcia@email.com',
        address: '321 Elm Street, Los Angeles, CA 90001',
        dateOfBirth: '1997-11-18',
        lastVisit: '2024-10-18',
        nextAppointment: '2024-12-08',
      },
    ];

    for (const patient of patients) {
      await db.execute(sql`
        INSERT INTO patients (
          patient_id, name, age, gender, blood_group, contact_number, 
          email, address, date_of_birth, last_visit, next_appointment,
          created_at, updated_at
        ) VALUES (
          ${patient.patientId}, ${patient.name}, ${patient.age}, ${patient.gender}, 
          ${patient.bloodGroup}, ${patient.contactNumber}, ${patient.email}, 
          ${patient.address}, ${patient.dateOfBirth}, ${patient.lastVisit}, 
          ${patient.nextAppointment}, NOW(), NOW()
        ) ON CONFLICT (patient_id) DO NOTHING
      `);
    }

    // Insert some sample visits
    const visits = [
      {
        patientId: 'P001',
        doctorId: 7, // Using the doctor we created earlier
        visitDate: '2024-10-15',
        reason: 'General Checkup',
        notes: 'Patient in good health. BP 120/80, HR 72. Continue current medications.',
      },
      {
        patientId: 'P001',
        doctorId: 7,
        visitDate: '2024-09-20',
        reason: 'Blood Pressure Monitoring',
        notes: 'BP slightly elevated. Advised to reduce salt intake and exercise regularly.',
      },
      {
        patientId: 'P002',
        doctorId: 7,
        visitDate: '2024-10-20',
        reason: 'Routine Consultation',
        notes: 'All vitals normal. Patient feeling well. No concerns noted.',
      },
      {
        patientId: 'P003',
        doctorId: 7,
        visitDate: '2024-10-10',
        reason: 'Follow-up Consultation',
        notes: 'Patient is managing conditions well. Continue current treatment plan.',
      },
    ];

    for (const visit of visits) {
      await db.execute(sql`
        INSERT INTO visits (
          patient_id, doctor_id, visit_date, reason, notes, created_at
        ) VALUES (
          ${visit.patientId}, ${visit.doctorId}, ${visit.visitDate}, 
          ${visit.reason}, ${visit.notes}, NOW()
        )
      `);
    }

    console.log('✅ Sample patients and visits created successfully!');
    console.log('📋 Created patients:');
    patients.forEach(p => {
      console.log(`  - ${p.name} (ID: ${p.patientId})`);
    });
    console.log('\n🔗 You can now visit: http://localhost:3000/patient/P001');

  } catch (error) {
    console.error('❌ Error seeding patients:', error);
  } finally {
    await pool.end();
  }
}

seedPatients();