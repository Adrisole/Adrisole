// ============================================================
// BOOKING AUTOMATION SYSTEM - Reminders.gs
// Daily reminder job: scans all confirmed bookings and sends
// reminder emails to clients whose appointment is tomorrow.
//
// This script is triggered automatically once per day at ~8 AM
// by the time-based trigger installed in Setup.gs.
// ============================================================

// ============================================================
// checkAndSendReminders  –  main daily reminder function
// ============================================================
// Runs every day at ~8 AM (set in installTriggers).
// Looks through every confirmed booking that has NOT yet had
// a reminder sent, and emails the client if their appointment
// is within the next 24–48 hour window.
// ============================================================
function checkAndSendReminders() {
  Logger.log("=== checkAndSendReminders started: " + new Date() + " ===");

  var ss     = SpreadsheetApp.getActiveSpreadsheet();
  var sheet  = ss.getSheetByName(CONFIG.BOOKINGS_SHEET_NAME);
  var lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    Logger.log("No bookings found – skipping reminder run.");
    return;
  }

  // Read all booking data in one call (efficient)
  var data = sheet.getRange(2, 1, lastRow - 1, CONFIG.COL.REMINDER_SENT).getValues();

  // Get "tomorrow" as a clean date for comparison
  var tomorrow  = getTomorrowDate();
  var dayAfter  = getDayAfterTomorrowDate(); // upper bound for the window
  var remindCount = 0;

  for (var i = 0; i < data.length; i++) {
    var row = data[i];

    var status       = row[CONFIG.COL.STATUS        - 1];
    var clientName   = row[CONFIG.COL.CLIENT_NAME   - 1];
    var clientEmail  = row[CONFIG.COL.CLIENT_EMAIL  - 1];
    var bookingId    = row[CONFIG.COL.BOOKING_ID    - 1];
    var service      = row[CONFIG.COL.SERVICE       - 1];
    var apptDate     = row[CONFIG.COL.APPT_DATE     - 1]; // stored as "YYYY-MM-DD" string
    var apptTime     = row[CONFIG.COL.APPT_TIME     - 1];
    var reminderSent = row[CONFIG.COL.REMINDER_SENT - 1];

    // Only process bookings that are:
    //   - Status = "Confirmed"
    //   - Reminder not yet sent
    //   - Appointment is tomorrow
    if (status !== "Confirmed")   continue;
    if (reminderSent === "Yes")   continue;
    if (!clientEmail)             continue;

    var apptDateObj = parseDateString(String(apptDate));
    if (!apptDateObj) continue;

    // Check if the appointment falls within the 24-hour reminder window
    if (apptDateObj >= tomorrow && apptDateObj < dayAfter) {
      try {
        sendReminderEmail(
          clientEmail,
          clientName,
          bookingId,
          service,
          String(apptDate),
          String(apptTime)
        );

        // Mark this booking as "reminder sent" in column M
        var sheetRowIndex = i + 2; // +2 because data starts at row 2
        sheet.getRange(sheetRowIndex, CONFIG.COL.REMINDER_SENT).setValue("Yes");

        remindCount++;
        Logger.log("Reminder sent: " + bookingId + " → " + clientEmail);

      } catch (emailErr) {
        // Log the error but continue processing other bookings
        Logger.log("ERROR sending reminder for " + bookingId + ": " + emailErr.message);
      }
    }
  }

  Logger.log("=== Reminder run complete. Sent: " + remindCount + " reminder(s) ===");
}

// ============================================================
// getTomorrowDate  –  returns midnight of tomorrow (local time)
// ============================================================
function getTomorrowDate() {
  var d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ============================================================
// getDayAfterTomorrowDate  –  returns midnight two days from now
// ============================================================
function getDayAfterTomorrowDate() {
  var d = new Date();
  d.setDate(d.getDate() + 2);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ============================================================
// parseDateString  –  converts "YYYY-MM-DD" string to a Date
// ============================================================
// Returns midnight of the given date, or null on parse failure.
// ============================================================
function parseDateString(dateStr) {
  try {
    // Handle Google Sheets auto-converted date objects
    if (dateStr instanceof Date) {
      var d = new Date(dateStr);
      d.setHours(0, 0, 0, 0);
      return d;
    }
    // Handle plain text "YYYY-MM-DD"
    var parts = dateStr.trim().split("-");
    if (parts.length !== 3) return null;
    var d = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10),
      0, 0, 0, 0
    );
    return isNaN(d.getTime()) ? null : d;
  } catch (e) {
    Logger.log("parseDateString error for '" + dateStr + "': " + e.message);
    return null;
  }
}

// ============================================================
// testReminderSystem  –  developer utility function
// ============================================================
// Run this manually to test that reminders work WITHOUT waiting
// for tomorrow's trigger. It sends a test reminder email to
// the business email address.
// ============================================================
function testReminderSystem() {
  var testDate = Utilities.formatDate(
    new Date(new Date().getTime() + 86400000), // 24 hours from now
    CONFIG.TIMEZONE,
    "yyyy-MM-dd"
  );

  sendReminderEmail(
    CONFIG.BUSINESS_EMAIL,   // Send test to yourself
    "Test Client",
    "BK-TEST-0001",
    "Test Service",
    testDate,
    "10:00 AM"
  );

  SpreadsheetApp.getUi().alert(
    "Test reminder email sent to: " + CONFIG.BUSINESS_EMAIL + "\n\n" +
    "Check your inbox to verify the email looks correct."
  );
}

// ============================================================
// testConfirmationEmail  –  developer utility function
// ============================================================
// Sends a test confirmation email to the business address
// so you can preview it before going live.
// ============================================================
function testConfirmationEmail() {
  var testDate = Utilities.formatDate(
    new Date(new Date().getTime() + 172800000), // 48 hours from now
    CONFIG.TIMEZONE,
    "yyyy-MM-dd"
  );

  sendConfirmationEmail(
    CONFIG.BUSINESS_EMAIL,
    "Test Client",
    "BK-TEST-0001",
    "Test Service – Haircut & Style",
    testDate,
    "2:00 PM"
  );

  SpreadsheetApp.getUi().alert(
    "Test confirmation email sent to: " + CONFIG.BUSINESS_EMAIL + "\n\n" +
    "Check your inbox to verify the email looks correct."
  );
}

// ============================================================
// cancelBooking  –  marks a booking as Cancelled by Booking ID
// ============================================================
// Run this manually by:
//   1. Pasting the Booking ID into the CANCEL_BOOKING_ID variable
//   2. Selecting cancelBooking in the function dropdown
//   3. Clicking Run
// ============================================================
var CANCEL_BOOKING_ID = "BK-XXXXXXXX-XXXX"; // Replace with real ID

function cancelBooking() {
  var ss     = SpreadsheetApp.getActiveSpreadsheet();
  var sheet  = ss.getSheetByName(CONFIG.BOOKINGS_SHEET_NAME);
  var lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    Logger.log("No bookings to cancel.");
    return;
  }

  var data = sheet.getRange(2, CONFIG.COL.BOOKING_ID, lastRow - 1, 1).getValues();

  for (var i = 0; i < data.length; i++) {
    if (String(data[i][0]).trim() === CANCEL_BOOKING_ID.trim()) {
      var sheetRow = i + 2;
      sheet.getRange(sheetRow, CONFIG.COL.STATUS).setValue("Cancelled");
      updateDashboard(ss);
      Logger.log("Booking " + CANCEL_BOOKING_ID + " marked as Cancelled.");
      SpreadsheetApp.getUi().alert("Booking " + CANCEL_BOOKING_ID + " has been cancelled.");
      return;
    }
  }

  SpreadsheetApp.getUi().alert(
    "Booking ID not found: " + CANCEL_BOOKING_ID + "\n\nPlease check the ID and try again."
  );
}
