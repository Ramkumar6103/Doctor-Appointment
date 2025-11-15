import {
  pgTable,
  serial,
  varchar,
  integer,
  text,
  date,
  timestamp,
  time,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/* ===============================
   🧍 PATIENTS TABLE
   =============================== */
export const patients = pgTable("patients", {
  patientId: varchar("patient_id", { length: 10 }).primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  age: integer("age"),
  gender: varchar("gender", { length: 10 }),
  bloodGroup: varchar("blood_group", { length: 5 }),
  contactNumber: varchar("contact_number", { length: 20 }),
  email: varchar("email", { length: 100 }).unique(),
  address: text("address"),
  dateOfBirth: date("date_of_birth"),
  lastVisit: date("last_visit"),
  nextAppointment: date("next_appointment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* ===============================
   👨‍⚕️ DOCTORS TABLE
   =============================== */
export const doctors = pgTable("doctors", {
  doctorId: serial("doctor_id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  specialization: varchar("specialization", { length: 100 }),
  contactNumber: varchar("contact_number", { length: 20 }),
  email: varchar("email", { length: 100 }).unique(),
  password: varchar("password", { length: 255 }),
  licenseNumber: varchar("license_number", { length: 50 }),
  isActive: varchar("is_active", { length: 10 }).default("true"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* ===============================
   📅 VISITS TABLE
   =============================== */
export const visits = pgTable("visits", {
  visitId: serial("visit_id").primaryKey(),
  patientId: varchar("patient_id", { length: 10 })
    .notNull()
    .references(() => patients.patientId, { onDelete: "cascade" }),
  doctorId: integer("doctor_id").references(() => doctors.doctorId),
  visitDate: date("visit_date").notNull(),
  reason: varchar("reason", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ===============================
   📋 APPOINTMENTS TABLE
   =============================== */
export const appointments = pgTable("appointments", {
  appointmentId: serial("appointment_id").primaryKey(),
  patientId: varchar("patient_id", { length: 10 })
    .notNull()
    .references(() => patients.patientId, { onDelete: "cascade" }),
  doctorId: integer("doctor_id")
    .notNull()
    .references(() => doctors.doctorId, { onDelete: "cascade" }),
  appointmentDate: date("appointment_date").notNull(),
  appointmentTime: time("appointment_time").notNull(),
  duration: integer("duration").default(30), // Duration in minutes
  status: varchar("status", { length: 20 }).default("scheduled"), // scheduled, confirmed, completed, cancelled, no-show
  type: varchar("type", { length: 50 }).default("consultation"), // consultation, follow-up, emergency, routine
  reason: varchar("reason", { length: 255 }),
  notes: text("notes"),
  reminderSent: boolean("reminder_sent").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* ===============================
   🔗 RELATIONS
   =============================== */
export const patientRelations = relations(patients, ({ many }) => ({
  visits: many(visits),
  appointments: many(appointments),
}));

export const doctorRelations = relations(doctors, ({ many }) => ({
  visits: many(visits),
  appointments: many(appointments),
}));

export const visitRelations = relations(visits, ({ one }) => ({
  patient: one(patients, {
    fields: [visits.patientId],
    references: [patients.patientId],
  }),
  doctor: one(doctors, {
    fields: [visits.doctorId],
    references: [doctors.doctorId],
  }),
}));

export const appointmentRelations = relations(appointments, ({ one }) => ({
  patient: one(patients, {
    fields: [appointments.patientId],
    references: [patients.patientId],
  }),
  doctor: one(doctors, {
    fields: [appointments.doctorId],
    references: [doctors.doctorId],
  }),
}));
