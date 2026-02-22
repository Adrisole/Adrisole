# Installation Guide
## Professional Booking Automation System

> **Who is this for?** Non-technical business owners who want a fully automated
> appointment booking system using free Google tools — no coding required after setup.

---

## What You Will Have When Done

- A **Google Sheet** that stores every booking automatically
- A **Google Form** that clients fill out to book appointments
- **Confirmation emails** sent instantly when someone books
- **Reminder emails** sent automatically 24 hours before each appointment
- **Double-booking prevention** — no two clients can book the same slot
- A **Dashboard** tab showing booking counts at a glance

---

## Before You Start

You need:
- [ ] A Google account (Gmail)
- [ ] About 20 minutes of uninterrupted time
- [ ] The four script files from this package:
  - `Code.gs`
  - `Setup.gs`
  - `EmailTemplates.gs`
  - `Reminders.gs`

---

## Step 1 — Create Your Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com)
2. Click the **"+"** button to create a new blank spreadsheet
3. Name it something like **"[Your Business] Bookings"**
4. Keep this tab open — you will return to it shortly

---

## Step 2 — Open the Apps Script Editor

1. In your new Google Sheet, click the top menu: **Extensions → Apps Script**
2. A new browser tab will open showing the script editor
3. You will see a default file called `Code.gs` with some placeholder text

---

## Step 3 — Paste the Scripts

### 3a. Replace the content of Code.gs

1. Click on `Code.gs` in the left sidebar
2. Select ALL the existing text (`Ctrl+A` / `Cmd+A`) and DELETE it
3. Open the file `Code.gs` from this package
4. Copy ALL its contents and paste it into the editor
5. Click the **Save** icon (floppy disk) or press `Ctrl+S` / `Cmd+S`

### 3b. Add Setup.gs

1. In the left sidebar, click the **"+"** button next to "Files"
2. Choose **Script**
3. Name the new file: `Setup` (the `.gs` extension is added automatically)
4. Delete any default content in the new file
5. Copy ALL contents of `Setup.gs` from this package and paste it in
6. Save with `Ctrl+S` / `Cmd+S`

### 3c. Add EmailTemplates.gs

1. Repeat the process above: click **"+"** → **Script**
2. Name it: `EmailTemplates`
3. Paste ALL contents of `EmailTemplates.gs` and save

### 3d. Add Reminders.gs

1. Repeat: **"+"** → **Script**
2. Name it: `Reminders`
3. Paste ALL contents of `Reminders.gs` and save

> **Tip:** Your left sidebar should now show 4 files:
> `Code`, `Setup`, `EmailTemplates`, `Reminders`

---

## Step 4 — Configure Your Business Details

1. Click on `Code.gs` in the sidebar
2. Find the `CONFIG` block near the top (around line 15)
3. Edit these values:

```javascript
BUSINESS_NAME:    "Your Salon Name",        // ← Your business name
BUSINESS_EMAIL:   "you@youremail.com",      // ← Your email address
BUSINESS_PHONE:   "+1 (555) 000-0000",      // ← Your phone number
BUSINESS_WEBSITE: "https://www.yoursite.com", // ← Your website
TIMEZONE:         "America/New_York",        // ← Your timezone
```

> **Timezone list:** [Click here for all valid timezone names](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)
> Examples: `"Europe/London"`, `"America/Los_Angeles"`, `"Asia/Dubai"`

4. Save the file after editing (`Ctrl+S`)

---

## Step 5 — Run First-Time Setup

1. In the editor, click the **function dropdown** (the box that says "Select function")
   It is in the toolbar near the top, to the left of the Run ▶ button
2. Select `runFirstTimeSetup` from the list
3. Click the **Run ▶** button
4. A popup will ask for permissions — click **Review permissions**
5. Choose your Google account
6. Click **Advanced** → **Go to [Project Name] (unsafe)**
   (This is normal — it's your own script, not from an unknown source)
7. Click **Allow**
8. The script will run. Switch back to your Google Sheet tab.

You should now see 4 new tabs at the bottom of your sheet:
- **Bookings** — where all appointments are recorded
- **Time Slots** — your available appointment times
- **Services** — your service menu
- **Dashboard** — a summary of booking counts

---

## Step 6 — Customize Your Services

1. Click the **Services** tab in your Google Sheet
2. Edit the rows to match your actual services:
   - Column A: Service Name (exactly as it will appear on the booking form)
   - Column B: Duration in minutes
   - Column C: Price
   - Column D: Description
3. Add or delete rows as needed
4. Keep at least one service row

---

## Step 7 — Customize Your Time Slots

1. Click the **Time Slots** tab
2. Edit the time slots to match your working hours
3. Column A = 24-hour format (`09:00`, `14:30`)
4. Column B = Display label clients see (`9:00 AM`, `2:30 PM`)
5. Add or remove rows to match your schedule

---

## Step 8 — Create Your Google Form

1. Go to [forms.google.com](https://forms.google.com)
2. Click **"+"** to create a new blank form
3. Name it: **"Book an Appointment – [Your Business Name]"**

### Add these questions IN ORDER:

| # | Question Title     | Question Type      | Required | Notes                              |
|---|--------------------|--------------------|----------|------------------------------------|
| 1 | Full Name          | Short answer       | Yes      |                                    |
| 2 | Email Address      | Short answer       | Yes      |                                    |
| 3 | Phone Number       | Short answer       | Yes      |                                    |
| 4 | Select Service     | Dropdown           | Yes      | Copy options from your Services tab |
| 5 | Appointment Date   | Short answer       | Yes      | Tell clients to enter YYYY-MM-DD   |
| 6 | Appointment Time   | Dropdown           | Yes      | Copy options from your Time Slots tab |
| 7 | Additional Notes   | Paragraph          | No       |                                    |

> **Important:** Question titles must match EXACTLY as shown above (including
> capitalization and spaces). The script reads form answers by their title.

### Date question tip:
For the "Appointment Date" question, add this description text:
> *Please enter the date in this format: YYYY-MM-DD (example: 2024-03-15)*

---

## Step 9 — Link the Form to Your Sheet

1. In Google Forms, click the **Responses** tab (at the top of the form)
2. Click the **Google Sheets icon** (green icon with a link symbol)
3. Click **"Select existing spreadsheet"**
4. Choose the booking spreadsheet you created in Step 1
5. Click **Select**

The form is now connected to your sheet.

---

## Step 10 — Install the Form Submit Trigger

This step makes the script run every time someone submits the form.

1. Go back to the **Apps Script editor** (Extensions → Apps Script in your Sheet)
2. Click the **clock icon** on the left sidebar (Triggers)
3. Click **"+ Add Trigger"** in the bottom-right corner
4. Configure the trigger:
   - **Choose function:** `onFormSubmit`
   - **Choose deployment:** Head
   - **Select event source:** From spreadsheet
   - **Select event type:** On form submit
5. Click **Save**
6. Grant permissions again if prompted (same as Step 5)

---

## Step 11 — Test Everything

### Test 1: Send a test confirmation email

1. In the Apps Script editor, select `testConfirmationEmail` from the function dropdown
2. Click Run ▶
3. Check your inbox — you should receive a formatted confirmation email

### Test 2: Send a test reminder email

1. Select `testReminderEmail` → Click Run ▶
2. Check your inbox

### Test 3: Submit a real test booking

1. Open your Google Form (click the eye icon to preview it)
2. Fill in all fields with test data and submit
3. Check:
   - [ ] The booking appears in the **Bookings** sheet (row 2)
   - [ ] You received a confirmation email
   - [ ] The Dashboard updated its counts

### Test 4: Test double-booking prevention

1. Submit the form again with the SAME date, time, and service
2. Check that you received a "slot unavailable" email
3. Check that only ONE booking appears in the sheet

---

## Step 12 — Share Your Form With Clients

1. In Google Forms, click the **Send** button (top right)
2. Copy the link and share it on your website, Instagram bio, WhatsApp, etc.
3. Optionally click **Shorten URL** for a cleaner link

---

## You're Live!

Your booking system is now fully operational. Every time a client submits the form:

1. The system checks if the slot is available
2. If available: saves the booking + sends a confirmation email to client + notifies you
3. If unavailable: sends the client a "slot taken" email automatically
4. Every morning at ~8 AM: reminder emails go out for appointments scheduled for tomorrow

---

## Troubleshooting

**Emails are not sending:**
- Make sure you granted all permissions when prompted
- Go to Apps Script → Triggers and verify both triggers are listed
- Check Apps Script → Executions for error logs

**Form answers are not being read correctly:**
- Verify that your Google Form question titles match EXACTLY what's in Code.gs
- Question titles are case-sensitive

**The "Select function" dropdown doesn't show my functions:**
- Make sure you saved all script files
- Try refreshing the Apps Script editor page

**Triggers disappeared:**
- In the Apps Script editor, select `reinstallTriggers` and click Run

**Date format issues:**
- Remind clients to enter dates as YYYY-MM-DD (2024-03-15, not 03/15/2024)
- Consider using a Date question type in Google Forms for stricter input

---

## Backup Your Setup

Once everything is working:

1. In Google Drive, right-click the spreadsheet → **Make a copy**
2. Name it "BACKUP – [Business Name] Bookings – [Date]"
3. Store this copy in a safe folder
4. The copy includes all your scripts — use it to restore if anything goes wrong
