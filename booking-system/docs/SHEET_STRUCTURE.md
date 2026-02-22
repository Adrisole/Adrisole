# Google Sheet & Form Structure Reference

## Google Sheet Tabs

### Tab 1: Bookings

This is the main data store. Every form submission creates one row here.

| Col | Header               | Type           | Description                                      |
|-----|----------------------|----------------|--------------------------------------------------|
| A   | Timestamp            | Date/Time      | When the form was submitted                      |
| B   | Booking ID           | Text           | Unique reference e.g. `BK-20240315-0001`         |
| C   | Status               | Dropdown       | `Confirmed` / `Cancelled` / `No-show`            |
| D   | Client Name          | Text           | Full name from form                              |
| E   | Client Email         | Text           | Email address from form                          |
| F   | Client Phone         | Text           | Phone number from form                           |
| G   | Service              | Text           | Selected service from form                       |
| H   | Appointment Date     | Text           | Date as `YYYY-MM-DD`                             |
| I   | Appointment Time     | Text           | Time as `HH:MM` or `H:MM AM/PM`                 |
| J   | Appointment DateTime | Date/Time      | Combined date+time (used by reminder system)     |
| K   | Notes                | Text           | Optional notes from client                       |
| L   | Confirmation Sent    | Dropdown       | `Yes` / `No` — set automatically                 |
| M   | Reminder Sent        | Dropdown       | `Yes` / `No` — set automatically                 |

### Tab 2: Time Slots

Reference table for available appointment times. Edit this to control availability.

| Col | Header    | Example         |
|-----|-----------|-----------------|
| A   | Time Slot | `09:00`         |
| B   | Label     | `9:00 AM`       |

Default slots: 9:00 AM – 5:00 PM in 30-minute increments.

### Tab 3: Services

Reference table for all services offered. Edit this to add/remove your services.

| Col | Header           | Example                        |
|-----|------------------|--------------------------------|
| A   | Service Name     | `Haircut & Style`              |
| B   | Duration (mins)  | `60`                           |
| C   | Price            | `$45`                          |
| D   | Description      | `Full haircut, wash, and style`|

### Tab 4: Dashboard

Summary KPI view. Updated automatically on each booking.

| Cell | Label                | Description             |
|------|----------------------|-------------------------|
| B2   | Confirmed Bookings   | Count of active bookings|
| B3   | Cancelled Bookings   | Count of cancellations  |
| B4   | No-shows             | Count of no-shows       |
| B5   | Total Bookings       | Sum of all              |
| B6   | Last Updated         | Timestamp of last count |

---

## Google Form Structure

Create a new form with these questions in this exact order.
Question titles must match character-for-character (case sensitive).

| # | Question Title       | Type         | Required | Instructions for Clients              |
|---|----------------------|--------------|----------|---------------------------------------|
| 1 | Full Name            | Short answer | Yes      | —                                     |
| 2 | Email Address        | Short answer | Yes      | —                                     |
| 3 | Phone Number         | Short answer | Yes      | —                                     |
| 4 | Select Service       | Dropdown     | Yes      | Options = Service Names from tab 3    |
| 5 | Appointment Date     | Short answer | Yes      | Format: YYYY-MM-DD (e.g. 2024-03-15)  |
| 6 | Appointment Time     | Dropdown     | Yes      | Options = Labels (col B) from tab 2   |
| 7 | Additional Notes     | Paragraph    | No       | Optional                              |

### Form Settings (recommended)

- **Collect email addresses:** On (as confirmation, optional)
- **Limit to 1 response:** Off (clients may book multiple appointments)
- **Show progress bar:** Off
- **Shuffle question order:** Off (must stay in listed order)

---

## Booking ID Format

```
BK - YYYYMMDD - NNNN
 │       │        └── 4-digit sequence (based on row count)
 │       └─────────── Date the booking was made
 └─────────────────── Fixed prefix
```

Examples:
- `BK-20240315-0001` — first booking made on March 15, 2024
- `BK-20240315-0007` — seventh booking ever recorded
- `BK-20241201-0042` — 42nd booking, made December 1, 2024

---

## Double-Booking Logic

The system blocks a slot if ALL three of these match an existing `Confirmed` row:

1. Same **Service** name
2. Same **Appointment Date**
3. Same **Appointment Time**

This means:
- Two clients can book the same time slot for **different services** (if you have multiple staff)
- A `Cancelled` or `No-show` booking does **not** block the slot — it becomes available again
- To re-block a cancelled slot, change its status back to `Confirmed`

---

## Email Flow Diagram

```
Client submits form
        │
        ▼
  Slot available?
   ┌─── YES ──────────────────────────────────────────┐
   │                                                   │
   ▼                                                   ▼
Save to Bookings sheet               Send "slot unavailable" email
        │                                  to client
        ▼
Send confirmation email
        to client
        │
        ▼
Send notification email
        to business owner
        │
        ▼
[Next morning at ~8 AM]
Check all bookings for tomorrow
        │
        ▼
Send reminder email to each
client with appointment tomorrow
(only if reminder not yet sent)
```
