# Appointment Reminder Email System Setup

This system automatically sends email reminders to patients at 7 AM for appointments scheduled the next day.

## Setup Instructions

### 1. Configure Email Settings

Update your `.env.local` file with your email credentials:

```env
# Email Configuration (Gmail example)
EMAIL_USER=your-clinic-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Cron Job Security Token
CRON_SECRET_TOKEN=your-secret-token-12345
```

#### For Gmail:
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an "App Password" (not your regular password)
3. Use the app password in `EMAIL_PASSWORD`

#### For Other Email Providers:
Update the transporter configuration in `/app/api/send-reminders/route.ts`:

```javascript
// For Outlook/Hotmail
const transporter = nodemailer.createTransporter({
  service: 'hotmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// For Custom SMTP
const transporter = nodemailer.createTransporter({
  host: 'your-smtp-server.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});
```

### 2. Set Up Cron Job

#### Option A: Using cron-job.org (Recommended for Vercel/shared hosting)

1. Go to [cron-job.org](https://cron-job.org)
2. Create a free account
3. Create a new cron job with these settings:
   - **URL**: `https://your-domain.com/api/send-reminders`
   - **Schedule**: `0 7 * * *` (Every day at 7:00 AM)
   - **HTTP Method**: POST
   - **Headers**: 
     ```
     Authorization: Bearer your-secret-token-12345
     Content-Type: application/json
     ```
   - **Request Body**: `{}`

#### Option B: Using Server Cron (For VPS/dedicated servers)

Add to your server's crontab:
```bash
# Edit crontab
crontab -e

# Add this line (runs at 7 AM daily)
0 7 * * * curl -X POST -H "Authorization: Bearer your-secret-token-12345" -H "Content-Type: application/json" -d '{}' https://your-domain.com/api/send-reminders
```

### 3. Test the System

#### Test 1: Check Tomorrow's Appointments
Visit: `https://your-domain.com/api/test-reminder`

This will show you:
- How many appointments are scheduled for tomorrow
- Which patients need reminders
- Patient email addresses

#### Test 2: Send Test Reminders
Make a POST request to: `https://your-domain.com/api/send-reminders`

Headers:
```
Authorization: Bearer your-secret-token-12345
Content-Type: application/json
```

Body: `{}`

### 4. How It Works

1. **Daily at 7 AM**: The cron job triggers the `/api/send-reminders` endpoint
2. **Query Database**: Finds all appointments scheduled for tomorrow that haven't had reminders sent
3. **Send Emails**: Sends personalized reminder emails to each patient
4. **Mark as Sent**: Updates the `reminderSent` flag to prevent duplicate emails
5. **Logging**: Logs success/failure for monitoring

### 5. Email Template Features

The reminder emails include:
- Patient's name
- Appointment date and time
- Doctor's name and specialization
- Professional HTML formatting
- Mobile-friendly design
- Important reminders (arrive 15 minutes early)

### 6. Security Features

- **API Key Protection**: Only requests with correct `Authorization` header are processed
- **Environment Variables**: Sensitive data stored securely
- **Error Handling**: Comprehensive error logging and reporting

### 7. Monitoring

The API returns detailed responses:
```json
{
  "message": "Reminder process completed",
  "totalAppointments": 5,
  "successCount": 4,
  "errorCount": 1,
  "errors": ["Failed to send to patient@email.com: Invalid email"]
}
```

### 8. Troubleshooting

#### Common Issues:

1. **"Unauthorized" Error**
   - Check your `CRON_SECRET_TOKEN` matches in both `.env.local` and cron job

2. **Email Not Sending**
   - Verify `EMAIL_USER` and `EMAIL_PASSWORD` are correct
   - For Gmail, ensure you're using an App Password, not your regular password
   - Check if 2FA is enabled on your email account

3. **No Appointments Found**
   - Verify appointments exist in database for tomorrow
   - Check appointment status is 'scheduled'
   - Ensure `reminderSent` is false

4. **Database Connection Issues**
   - Verify `DATABASE_URL` is correct
   - Check database server is accessible

### 9. Customization

#### Modify Email Template:
Edit the `createReminderEmail` function in `/app/api/send-reminders/route.ts`

#### Change Reminder Timing:
Update the cron schedule:
- `0 8 * * *` = 8 AM daily
- `0 7 * * 1-5` = 7 AM weekdays only
- `30 6 * * *` = 6:30 AM daily

#### Add SMS Reminders:
Integrate with services like Twilio by adding SMS logic to the reminder endpoint.

## Production Deployment

1. Deploy your Next.js app to Vercel, Netlify, or your hosting provider
2. Set up environment variables in your hosting platform
3. Configure the cron job with your production URL
4. Test the system with a few appointments
5. Monitor logs for the first few days

## Support

If you encounter issues:
1. Check the API logs in your hosting platform
2. Test the `/api/test-reminder` endpoint first
3. Verify all environment variables are set correctly
4. Ensure your email provider allows SMTP access