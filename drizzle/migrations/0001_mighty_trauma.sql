CREATE TABLE "doctors" (
	"doctor_id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"specialization" varchar(100),
	"contact_number" varchar(20),
	"email" varchar(100)
);
--> statement-breakpoint
CREATE TABLE "patients" (
	"patient_id" varchar(10) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"age" integer,
	"gender" varchar(10),
	"blood_group" varchar(5),
	"contact_number" varchar(20),
	"email" varchar(100),
	"address" text,
	"date_of_birth" date,
	"last_visit" date,
	"next_appointment" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "patients_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "visits" (
	"visit_id" serial PRIMARY KEY NOT NULL,
	"patient_id" varchar(10) NOT NULL,
	"doctor_id" integer,
	"visit_date" date NOT NULL,
	"reason" varchar(255),
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "users" CASCADE;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_patient_id_patients_patient_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("patient_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_doctor_id_doctors_doctor_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("doctor_id") ON DELETE no action ON UPDATE no action;