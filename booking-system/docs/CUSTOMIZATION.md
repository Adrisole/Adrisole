# Customization Guide
## Professional Booking Automation System

This guide explains how to customize every part of the system after installation.
No advanced technical knowledge is required.

---

## Table of Contents

1. [Change Business Details](#1-change-business-details)
2. [Customize Email Templates](#2-customize-email-templates)
3. [Add or Remove Services](#3-add-or-remove-services)
4. [Add or Remove Time Slots](#4-add-or-remove-time-slots)
5. [Change the Reminder Timing](#5-change-the-reminder-timing)
6. [Change Email Colors and Branding](#6-change-email-colors-and-branding)
7. [Cancel a Booking Manually](#7-cancel-a-booking-manually)
8. [Add a New Column to the Bookings Sheet](#8-add-a-new-column-to-the-bookings-sheet)
9. [Duplicate for a Second Business](#9-duplicate-for-a-second-business)
10. [Understand the Triggers](#10-understand-the-triggers)

---

## 1. Change Business Details

**File:** `Code.gs` — the `CONFIG` block at the top

```javascript
var CONFIG = {
  BUSINESS_NAME:    "Glow Beauty Studio",
  BUSINESS_EMAIL:   "hello@glowbeauty.com",
  BUSINESS_PHONE:   "+1 (555) 123-4567",
  BUSINESS_WEBSITE: "https://www.glowbeautystudio.com",
  TIMEZONE:         "America/Chicago",
  // ... (do not edit below this line unless following this guide)
};
```

After editing, save the file. Changes take effect immediately on the next form submission.

---

## 2. Customize Email Templates

**File:** `EmailTemplates.gs`

There are four email templates, each built by a dedicated function:

| Function | When Sent |
|---|---|
| `buildConfirmationEmailBody()` | Immediately after a successful booking |
| `buildReminderEmailBody()` | 24 hours before the appointment |
| `buildUnavailableEmailBody()` | When the requested slot is already taken |
| `buildBusinessNotificationBody()` | Sent to YOU when a new booking is made |

### How to edit email text

Find the function you want to edit. Look for text between single quotes `'...'` — these are the parts clients actually read.

**Example — change the confirmation message:**

Find this text in `buildConfirmationEmailBody`:
```javascript
'Great news! Your appointment has been confirmed. Here are your booking details:'
```

Change it to anything you like:
```javascript
'We\'re so excited to see you! Your appointment is locked in. Here are the details:'
```

> **Tip:** If your text contains an apostrophe (`'`), put a backslash before it: `We\'re`

### How to edit the subject line

Subject lines are in the functions that **call** the template builders, in `EmailTemplates.gs`:

```javascript
// Confirmation subject
var subject = "Your Appointment is Confirmed – " + CONFIG.BUSINESS_NAME;

// Reminder subject
var subject = "Reminder: Your Appointment Tomorrow – " + CONFIG.BUSINESS_NAME;

// Slot unavailable subject
var subject = "Booking Request – Date Unavailable | " + CONFIG.BUSINESS_NAME;
```

Change the text in quotes to anything you want.

### Preview before going live

After editing, run the test functions to see your changes:

1. In Apps Script editor, select `testConfirmationEmail` → Run ▶
2. Select `testReminderSystem` → Run ▶
3. Check your inbox

---

## 3. Add or Remove Services

1. Open your Google Sheet → click the **Services** tab
2. Add a new row for each service you want to add
3. Delete a row to remove a service
4. **Important:** After changing services, you must also update your Google Form:
   - Open Google Forms
   - Click on the "Select Service" question
   - Edit the dropdown options to match your Services sheet

---

## 4. Add or Remove Time Slots

1. Open your Google Sheet → click the **Time Slots** tab
2. Add or remove rows as needed
3. Column A = 24-hour time (`14:30`)
4. Column B = Display label (`2:30 PM`)
5. **Important:** Update the "Appointment Time" dropdown in your Google Form to match

### Tips for common schedules

**Half-day (morning only):**
Keep only slots from 09:00 to 12:30 and delete the afternoon rows.

**Extended hours:**
Add rows like `18:00 / 6:00 PM`, `18:30 / 6:30 PM`, etc.

**Lunch break:**
Simply delete the 12:00 and 12:30 rows — those slots won't be offered.

---

## 5. Change the Reminder Timing

By default, reminders are sent for appointments that are **exactly tomorrow**.
The daily trigger runs at **~8:00 AM**.

### Change when the trigger runs

1. In Apps Script, click the **clock icon** (Triggers) in the left sidebar
2. Find the `checkAndSendReminders` trigger
3. Click the **pencil icon** to edit it
4. Change **"At hour"** to any hour you prefer (e.g., 9 for 9 AM)
5. Save

### Change how many hours in advance reminders fire

Open `Reminders.gs` and find these two functions:

```javascript
function getTomorrowDate() {
  var d = new Date();
  d.setDate(d.getDate() + 1);   // ← Change 1 to 2 for 48-hour reminders
  d.setHours(0, 0, 0, 0);
  return d;
}

function getDayAfterTomorrowDate() {
  var d = new Date();
  d.setDate(d.getDate() + 2);   // ← Change 2 to 3 to match
  d.setHours(0, 0, 0, 0);
  return d;
}
```

To send reminders **48 hours** before instead of 24:
- Change the first function's `+1` to `+2`
- Change the second function's `+2` to `+3`

---

## 6. Change Email Colors and Branding

**File:** `EmailTemplates.gs`

Colors are defined as hex codes in the `style="background:#XXXXXX"` attributes.

| Email | Header Color | Where to find it |
|---|---|---|
| Confirmation | `#1a1a2e` (dark navy) | `buildConfirmationEmailBody` |
| Reminder | `#0f3460` (dark blue) | `buildReminderEmailBody` |
| Slot unavailable | `#c0392b` (red) | `buildUnavailableEmailBody` |
| Business notification | `#16213e` (dark) | `buildBusinessNotificationBody` |

To change a color, replace the hex code. Use [coolors.co](https://coolors.co) to pick colors.

**Example — change confirmation header to a warm purple:**
```javascript
// Before:
'<div style="background:#1a1a2e;padding:30px 40px;...">'

// After:
'<div style="background:#6c3483;padding:30px 40px;...">'
```

---

## 7. Cancel a Booking Manually

### Quick method (via the sheet):

1. Open the **Bookings** tab
2. Find the booking row
3. Click the cell in the **Status** column (column C)
4. Change it from `Confirmed` to `Cancelled` using the dropdown
5. The dashboard will update automatically on the next form submission

### Script method (by Booking ID):

1. Open Apps Script editor
2. In `Reminders.gs`, find this line near the bottom:
   ```javascript
   var CANCEL_BOOKING_ID = "BK-XXXXXXXX-XXXX";
   ```
3. Replace the placeholder with the actual Booking ID (e.g., `"BK-20240315-0003"`)
4. Select `cancelBooking` from the function dropdown → Click Run ▶

---

## 8. Add a New Column to the Bookings Sheet

If you want to track extra information (e.g., "Referred By"):

### Step 1 — Add the column to the sheet header

1. Open the **Bookings** sheet
2. Click on the header row, column N (the first empty column)
3. Type your new column name: `Referred By`

### Step 2 — Update CONFIG.COL in Code.gs

In `Code.gs`, find the `COL` section in CONFIG:

```javascript
COL: {
  TIMESTAMP:        1,
  BOOKING_ID:       2,
  // ... existing columns ...
  REMINDER_SENT:   13,
  REFERRED_BY:     14,   // ← Add this line
}
```

### Step 3 — Add the form field

1. In Google Forms, add a new "Short answer" question: `How did you hear about us?`
2. In `Code.gs`, read the response in `onFormSubmit`:
   ```javascript
   var referredBy = (responses["How did you hear about us?"] || [""])[0].trim();
   ```
3. Add it to the `appendRow` call (in the right position):
   ```javascript
   bSheet.appendRow([
     new Date(), bookingId, "Confirmed",
     clientName, clientEmail, clientPhone,
     service, apptDate, apptTime, apptDateTime,
     notes, "No", "No",
     referredBy    // ← Add this at the end
   ]);
   ```

---

## 9. Duplicate for a Second Business

The system is designed to be easily duplicated. Each copy is completely independent.

### Steps:

1. **In Google Drive**, right-click on the booking spreadsheet
2. Click **"Make a copy"**
3. Rename it to the new business name
4. Open the copy and go to **Extensions → Apps Script**
5. Update `CONFIG` in `Code.gs` with the new business details
6. Select `runFirstTimeSetup` → Run ▶ (this resets the sheets for the new business)
7. Create a **new Google Form** for the new business (repeat Step 8 of INSTALLATION.md)
8. Link the new form to the new spreadsheet copy

Each spreadsheet + form pair is a completely independent booking system.

---

## 10. Understand the Triggers

Your system uses two triggers:

### Trigger 1: onFormSubmit

| Property | Value |
|---|---|
| Function | `onFormSubmit` |
| Event source | From spreadsheet |
| Event type | On form submit |
| Installed by | You (manually, Step 10 of installation) |
| What it does | Runs every time a client submits the booking form |

### Trigger 2: checkAndSendReminders

| Property | Value |
|---|---|
| Function | `checkAndSendReminders` |
| Event source | Time-driven |
| Type | Daily |
| Time | ~8:00 AM |
| Installed by | `runFirstTimeSetup` (automatic) |
| What it does | Scans bookings and sends reminder emails for tomorrow's appointments |

### View your triggers

1. Open Apps Script editor
2. Click the **clock icon** in the left sidebar
3. Both triggers should appear in the list

### If a trigger stops working

1. In the Apps Script editor, select `reinstallTriggers` from the dropdown
2. Click Run ▶
3. The daily reminder trigger will be recreated

For the `onFormSubmit` trigger, follow Step 10 of the Installation guide to add it back.

---

## Quick Reference: Files and Their Purpose

| File | Purpose |
|---|---|
| `Code.gs` | Core logic: handles form submissions, checks for double bookings, saves data |
| `Setup.gs` | One-time setup: creates sheets, headers, formatting, and installs daily trigger |
| `EmailTemplates.gs` | All email content: HTML templates, text, colors, layout |
| `Reminders.gs` | Daily reminder job + utility functions (cancel booking, test emails) |
| `appsscript.json` | Project configuration: permissions and runtime settings |
