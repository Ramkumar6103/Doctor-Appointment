const bcrypt = require('bcryptjs');
const { drizzle } = require('drizzle-orm/node-postgres');
const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

// Import schema
const { doctors } = require('../drizzle/schema.ts');

async function seedDoctor() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool);

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Insert test doctor
    const result = await db.insert(doctors).values({
      name: 'Dr. John Smith',
      email: 'doctor@clinic.com',
      password: hashedPassword,
      specialization: 'General Practice',
      contactNumber: '+1 (555) 123-4567',
      licenseNumber: 'MD123456',
      isActive: 'true',
    }).returning();

    console.log('✅ Test doctor created successfully:');
    console.log('Email: doctor@clinic.com');
    console.log('Password: password123');
    console.log('Doctor ID:', result[0].doctorId);

  } catch (error) {
    if (error.code === '23505') {
      console.log('⚠️  Doctor with this email already exists');
    } else {
      console.error('❌ Error creating doctor:', error);
    }
  } finally {
    await pool.end();
  }
}

seedDoctor();