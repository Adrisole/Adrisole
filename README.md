# Professional Booking Automation System

A production-ready appointment booking system for small service businesses — beauty
salons, clinics, therapists, and similar — built entirely with free Google tools.

**No monthly fees. No third-party software. No coding required after setup.**

---

## What It Does

- Clients fill out a **Google Form** to book appointments
- All bookings are stored automatically in **Google Sheets**
- **Confirmation emails** are sent instantly after every successful booking
- **Reminder emails** are sent automatically 24 hours before each appointment
- **Double-booking is prevented** — the same slot cannot be booked twice
- Appointment slots are **predefined by you** — no dynamic calendar needed
- Business owner receives an **instant notification** for every new booking

---

## System Components

| File | Description |
|---|---|
| `booking-system/scripts/Code.gs` | Core logic — form handler, double-booking check, booking ID generation |
| `booking-system/scripts/Setup.gs` | One-click first-time setup — creates all sheet tabs, headers, triggers |
| `booking-system/scripts/EmailTemplates.gs` | All 4 email templates with full HTML styling |
| `booking-system/scripts/Reminders.gs` | Daily reminder job + cancel booking + test utilities |
| `booking-system/scripts/appsscript.json` | Project manifest — permissions and runtime config |
| `booking-system/docs/INSTALLATION.md` | Step-by-step setup guide for non-technical users |
| `booking-system/docs/CUSTOMIZATION.md` | How to edit emails, services, slots, colors, triggers |
| `booking-system/docs/SHEET_STRUCTURE.md` | Full reference for sheet columns, form fields, email flow |

---

## Quick Start

1. Create a new Google Sheet
2. Open **Extensions → Apps Script**
3. Paste the 4 script files (`Code.gs`, `Setup.gs`, `EmailTemplates.gs`, `Reminders.gs`)
4. Edit the `CONFIG` block in `Code.gs` with your business details
5. Run `runFirstTimeSetup`
6. Create a Google Form with the required questions
7. Link the form to the sheet
8. Install the `onFormSubmit` trigger

Full step-by-step instructions: [`docs/INSTALLATION.md`](booking-system/docs/INSTALLATION.md)

---

## Google Sheet Structure

| Tab | Purpose |
|---|---|
| Bookings | Every appointment record (13 columns) |
| Time Slots | Available appointment times (editable) |
| Services | Service menu with pricing (editable) |
| Dashboard | Live booking count summary |

Full column reference: [`docs/SHEET_STRUCTURE.md`](booking-system/docs/SHEET_STRUCTURE.md)

---

## Google Form Fields

The form must have these questions in order (titles are case-sensitive):

1. Full Name
2. Email Address
3. Phone Number
4. Select Service _(dropdown)_
5. Appointment Date _(format: YYYY-MM-DD)_
6. Appointment Time _(dropdown)_
7. Additional Notes _(optional)_

---

## Email System

Four automated emails:

| Email | Recipient | Trigger |
|---|---|---|
| Booking Confirmation | Client | Immediately on successful booking |
| Business Notification | Business owner | Simultaneously with client confirmation |
| Slot Unavailable | Client | When requested slot is already taken |
| Appointment Reminder | Client | Daily job, 24 hours before appointment |

All emails are fully branded HTML with a plain-text fallback. Customize in
[`EmailTemplates.gs`](booking-system/scripts/EmailTemplates.gs).

---

## Triggers

| Trigger | Type | Function | Purpose |
|---|---|---|---|
| On form submit | Event-driven | `onFormSubmit` | Processes each booking |
| Daily at 8 AM | Time-driven | `checkAndSendReminders` | Sends 24-hour reminders |

---

## Customization

- Edit `CONFIG` in `Code.gs` to change business name, email, timezone
- Edit the **Services** sheet tab to update your service menu
- Edit the **Time Slots** sheet tab to change working hours
- Edit `EmailTemplates.gs` to change email copy, colors, and layout
- Duplicate the entire spreadsheet to run independent systems for multiple locations

Full guide: [`docs/CUSTOMIZATION.md`](booking-system/docs/CUSTOMIZATION.md)

---

## Requirements

- Google account (free)
- Google Sheets (free)
- Google Forms (free)
- Google Apps Script (free, included with Google account)
- Gmail (used to send emails)

---

## Packaging as a Digital Product

To sell or distribute this system:

1. Zip the `booking-system/` folder
2. Include all 4 `.gs` files + `appsscript.json` + both docs
3. The buyer:
   - Creates a new Google Sheet
   - Pastes the scripts
   - Edits `CONFIG`
   - Runs `runFirstTimeSetup`
   - Follows `INSTALLATION.md` for form setup

Each installation is completely independent. No license server or account required.
