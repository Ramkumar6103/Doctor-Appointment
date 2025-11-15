"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader, Mail, Calendar, User, Clock } from "lucide-react";

interface Appointment {
  appointmentId: number;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  reminderSent: boolean;
  status: string;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  doctorSpecialization?: string;
}

interface TestResponse {
  message: string;
  tomorrowDate: string;
  totalAppointments: number;
  appointments: Appointment[];
  pendingReminders: number;
}

interface SendResponse {
  message: string;
  totalAppointments: number;
  successCount: number;
  errorCount: number;
  errors?: string[];
}

export default function RemindersAdminPage() {
  const [testData, setTestData] = useState<TestResponse | null>(null);
  const [sendResult, setSendResult] = useState<SendResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const testReminders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/test-reminder');
      const data = await response.json();
      setTestData(data);
    } catch (error) {
      console.error('Error testing reminders:', error);
      alert('Error testing reminders. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const sendReminders = async () => {
    if (!confirm('Are you sure you want to send reminder emails to all patients with appointments tomorrow?')) {
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/send-reminders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET_TOKEN || 'your-secret-token-12345'}`
        },
        body: JSON.stringify({})
      });
      
      const data = await response.json();
      setSendResult(data);
      
      if (response.ok) {
        alert(`Reminders sent successfully! ${data.successCount} emails sent.`);
        // Refresh test data to see updated reminderSent status
        testReminders();
      } else {
        alert(`Error sending reminders: ${data.error}`);
      }
    } catch (error) {
      console.error('Error sending reminders:', error);
      alert('Error sending reminders. Check console for details.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">
            Appointment Reminder System
          </h1>
          <p className="text-muted-foreground">
            Test and manage appointment reminder emails
          </p>
        </div>

        {/* Control Panel */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Reminder Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button 
              onClick={testReminders} 
              disabled={loading}
              variant="outline"
              className="flex items-center gap-2"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
              Check Tomorrow&apos;s Appointments
            </Button>
            
            <Button 
              onClick={sendReminders} 
              disabled={sending || !testData || testData.pendingReminders === 0}
              className="flex items-center gap-2"
            >
              {sending ? <Loader className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              Send Reminder Emails
            </Button>
          </CardContent>
        </Card>

        {/* Test Results */}
        {testData && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Tomorrow&apos;s Appointments ({testData.tomorrowDate})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{testData.totalAppointments}</div>
                  <div className="text-sm text-blue-600">Total Appointments</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{testData.pendingReminders}</div>
                  <div className="text-sm text-orange-600">Pending Reminders</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{testData.totalAppointments - testData.pendingReminders}</div>
                  <div className="text-sm text-green-600">Reminders Sent</div>
                </div>
              </div>

              {testData.appointments.length > 0 ? (
                <div className="space-y-4">
                  {testData.appointments.map((appointment) => (
                    <div key={appointment.appointmentId} className="border rounded-lg p-4 bg-white">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-500" />
                          <span className="font-semibold">{appointment.patientName}</span>
                          <Badge variant={appointment.reminderSent ? "default" : "secondary"}>
                            {appointment.reminderSent ? "Reminder Sent" : "Pending"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {appointment.appointmentTime}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Email:</span> {appointment.patientEmail || 'No email'}
                        </div>
                        <div>
                          <span className="font-medium">Doctor:</span> Dr. {appointment.doctorName}
                        </div>
                        <div>
                          <span className="font-medium">Reason:</span> {appointment.reason}
                        </div>
                        <div>
                          <span className="font-medium">Status:</span> {appointment.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No appointments scheduled for tomorrow
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Send Results */}
        {sendResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Send Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{sendResult.totalAppointments}</div>
                  <div className="text-sm text-blue-600">Total Processed</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{sendResult.successCount}</div>
                  <div className="text-sm text-green-600">Successfully Sent</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{sendResult.errorCount}</div>
                  <div className="text-sm text-red-600">Failed</div>
                </div>
              </div>

              {sendResult.errors && sendResult.errors.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold text-red-600 mb-2">Errors:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-red-600">
                    {sendResult.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Setup Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            <ol className="list-decimal list-inside space-y-2">
              <li>Configure email settings in your <code>.env.local</code> file</li>
              <li>Set up a cron job at <a href="https://cron-job.org" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">cron-job.org</a></li>
              <li>Schedule: <code>0 7 * * *</code> (daily at 7 AM)</li>
              <li>URL: <code>https://your-domain.com/api/send-reminders</code></li>
              <li>Method: POST with Authorization header</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              See <code>APPOINTMENT_REMINDERS_SETUP.md</code> for detailed setup instructions.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}