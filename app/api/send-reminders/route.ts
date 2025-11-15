import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appointments, patients, doctors } from "@/drizzle/schema";
import { eq, and } from "drizzle-orm";
import nodemailer from "nodemailer";

// Create email transporter (using Gmail as example)
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // Your email
      pass: process.env.EMAIL_PASSWORD, // Your app password
    },
  });
};

// Email template for appointment reminder
const createReminderEmail = (patientName: string, doctorName: string, appointmentDate: string, appointmentTime: string, doctorSpecialization?: string) => {
  return {
    subject: `Appointment Reminder - Tomorrow at ${appointmentTime}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0;">Appointment Reminder</h1>
        </div>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #1e40af; margin-top: 0;">Hello ${patientName},</h2>
          <p style="font-size: 16px; line-height: 1.6; color: #374151;">
            This is a friendly reminder that you have an appointment scheduled for <strong>tomorrow</strong>.
          </p>
        </div>

        <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb;">
          <h3 style="color: #1e40af; margin-top: 0;">Appointment Details:</h3>
          <ul style="list-style: none; padding: 0;">
            <li style="margin-bottom: 10px;"><strong>📅 Date:</strong> ${appointmentDate}</li>
            <li style="margin-bottom: 10px;"><strong>🕐 Time:</strong> ${appointmentTime}</li>
            <li style="margin-bottom: 10px;"><strong>👨‍⚕️ Doctor:</strong> Dr. ${doctorName}</li>
            ${doctorSpecialization ? `<li style="margin-bottom: 10px;"><strong>🏥 Specialization:</strong> ${doctorSpecialization}</li>` : ''}
          </ul>
        </div>

        <div style="margin: 30px 0; padding: 15px; background-color: #fef3c7; border-radius: 8px; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e;">
            <strong>⚠️ Important:</strong> Please arrive 15 minutes early for check-in. If you need to reschedule or cancel, please contact us as soon as possible.
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Thank you for choosing our clinic. We look forward to seeing you tomorrow!
          </p>
          <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
            This is an automated reminder. Please do not reply to this email.
          </p>
        </div>
      </div>
    `,
    text: `
      Appointment Reminder
      
      Hello ${patientName},
      
      This is a friendly reminder that you have an appointment scheduled for tomorrow.
      
      Appointment Details:
      - Date: ${appointmentDate}
      - Time: ${appointmentTime}
      - Doctor: Dr. ${doctorName}
      ${doctorSpecialization ? `- Specialization: ${doctorSpecialization}` : ''}
      
      Please arrive 15 minutes early for check-in. If you need to reschedule or cancel, please contact us as soon as possible.
      
      Thank you for choosing our clinic. We look forward to seeing you tomorrow!
    `
  };
};

export async function POST(request: NextRequest) {
  try {
    // Verify the request is from cron-job.org or has the correct API key
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.CRON_SECRET_TOKEN;
    
    if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDateString = tomorrow.toISOString().split('T')[0]; // Format: YYYY-MM-DD

    console.log(`Checking for appointments on: ${tomorrowDateString}`);

    // Fetch appointments for tomorrow that haven't had reminders sent
    const tomorrowAppointments = await db
      .select({
        appointmentId: appointments.appointmentId,
        appointmentDate: appointments.appointmentDate,
        appointmentTime: appointments.appointmentTime,
        reason: appointments.reason,
        reminderSent: appointments.reminderSent,
        patientName: patients.name,
        patientEmail: patients.email,
        doctorName: doctors.name,
        doctorSpecialization: doctors.specialization,
      })
      .from(appointments)
      .leftJoin(patients, eq(appointments.patientId, patients.patientId))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.doctorId))
      .where(
        and(
          eq(appointments.appointmentDate, tomorrowDateString),
          eq(appointments.status, 'scheduled'),
          eq(appointments.reminderSent, false)
        )
      );

    console.log(`Found ${tomorrowAppointments.length} appointments for tomorrow`);

    if (tomorrowAppointments.length === 0) {
      return NextResponse.json({
        message: "No appointments found for tomorrow or all reminders already sent",
        count: 0
      });
    }

    const transporter = createTransporter();
    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    // Send reminder emails
    for (const appointment of tomorrowAppointments) {
      try {
        if (!appointment.patientEmail) {
          console.log(`No email found for patient: ${appointment.patientName}`);
          errorCount++;
          errors.push(`No email for patient: ${appointment.patientName}`);
          continue;
        }

        const emailContent = createReminderEmail(
          appointment.patientName || 'Patient',
          appointment.doctorName || 'Doctor',
          new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          appointment.appointmentTime || 'TBD',
          appointment.doctorSpecialization || undefined
        );

        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: appointment.patientEmail,
          subject: emailContent.subject,
          html: emailContent.html,
          text: emailContent.text,
        });

        // Mark reminder as sent
        await db
          .update(appointments)
          .set({ reminderSent: true })
          .where(eq(appointments.appointmentId, appointment.appointmentId));

        console.log(`Reminder sent to: ${appointment.patientEmail}`);
        successCount++;

      } catch (emailError) {
        console.error(`Failed to send reminder to ${appointment.patientEmail}:`, emailError);
        errorCount++;
        errors.push(`Failed to send to ${appointment.patientEmail}: ${emailError}`);
      }
    }

    return NextResponse.json({
      message: "Reminder process completed",
      totalAppointments: tomorrowAppointments.length,
      successCount,
      errorCount,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error("Error in send-reminders API:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 }
    );
  }
}

// GET method for testing
export async function GET() {
  return NextResponse.json({
    message: "Appointment reminder endpoint is working",
    info: "Use POST method with proper authorization to send reminders"
  });
}