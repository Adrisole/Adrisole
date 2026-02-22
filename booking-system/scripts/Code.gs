// ============================================================
// BOOKING AUTOMATION SYSTEM - Code.gs
// Main entry point: handles form submissions, validates
// availability, records bookings, and sends confirmations.
//
// Author: Your Business Name
// Version: 1.0.0
// ============================================================

// ---------- CONFIGURATION ----------
// Edit these values to match your business. Do NOT change
// anything else in this file unless you know what you are doing.

var CONFIG = {
  // The name shown to clients in every outgoing email
  BUSINESS_NAME: "Your Business Name",

  // Reply-to address for client responses
  BUSINESS_EMAIL: "youremail@example.com",

  // Your business phone number (shown in emails)
  BUSINESS_PHONE: "+1 (555) 000-0000",

  // Your website (shown in email footer)
  BUSINESS_WEBSITE: "https://www.yourbusiness.com",

  // Timezone used when displaying appointment times
  // Full list: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
  TIMEZONE: "America/New_York",

  // Name of the sheet tab that stores bookings
  BOOKINGS_SHEET_NAME: "Bookings",

  // Name of the sheet tab that stores available time slots
  SLOTS_SHEET_NAME: "Time Slots",

  // Name of the sheet tab that stores available services
  SERVICES_SHEET_NAME: "Services",

  // Name of the sheet tab for dashboard / summary counts
  DASHBOARD_SHEET_NAME: "Dashboard",

  // Column index mapping for the Bookings sheet (1-based)
  // If you add columns, update these numbers accordingly.
  COL: {
    TIMESTAMP:        1,  // A - Date/time the form was submitted
    BOOKING_ID:       2,  // B - Unique booking reference
    STATUS:           3,  // C - Confirmed / Cancelled / No-show
    CLIENT_NAME:      4,  // D - Full name
    CLIENT_EMAIL:     5,  // E - Email address
    CLIENT_PHONE:     6,  // F - Phone number
    SERVICE:          7,  // G - Selected service
    APPT_DATE:        8,  // H - Appointment date (YYYY-MM-DD)
    APPT_TIME:        9,  // I - Appointment time (HH:MM)
    APPT_DATETIME:   10,  // J - Combined date+time (for sorting / reminders)
    NOTES:           11,  // K - Any extra notes from client
    CONFIRM_SENT:    12,  // L - "Yes" once confirmation email sent
    REMINDER_SENT:   13,  // M - "Yes" once reminder email sent
  }
};

// ============================================================
// onFormSubmit  –  triggered automatically by Google Forms
// ============================================================
// This function runs every time a client submits the booking
// form. It:
//   1. Reads the submitted answers
//   2. Checks for double-booking on the requested slot
//   3. If the slot is free, saves the booking and sends a
//      confirmation email to the client and the business
//   4. If the slot is taken, sends a "slot unavailable" email
// ============================================================
function onFormSubmit(e) {
  try {
    // e.namedValues is an object where keys are question titles
    // and values are arrays (always take index [0])
    var responses = e.namedValues;

    // --- Parse form responses ---
    var clientName  = (responses["Full Name"]         || [""])[0].trim();
    var clientEmail = (responses["Email Address"]      || [""])[0].trim().toLowerCase();
    var clientPhone = (responses["Phone Number"]       || [""])[0].trim();
    var service     = (responses["Select Service"]     || [""])[0].trim();
    var apptDate    = (responses["Appointment Date"]   || [""])[0].trim();
    var apptTime    = (responses["Appointment Time"]   || [""])[0].trim();
    var notes       = (responses["Additional Notes"]   || [""])[0].trim();

    // Basic guard: if critical fields are missing, log and stop
    if (!clientName || !clientEmail || !apptDate || !apptTime || !service) {
      Logger.log("onFormSubmit: missing required fields – aborting.");
      return;
    }

    var ss     = SpreadsheetApp.getActiveSpreadsheet();
    var bSheet = ss.getSheetByName(CONFIG.BOOKINGS_SHEET_NAME);

    // --- Double-booking check ---
    if (isSlotTaken(bSheet, apptDate, apptTime, service)) {
      // The requested slot is already booked – notify the client
      sendSlotUnavailableEmail(clientEmail, clientName, apptDate, apptTime, service);
      Logger.log("Slot taken: " + apptDate + " " + apptTime + " for " + service);
      return;
    }

    // --- Generate unique booking ID (e.g. BK-20240315-0001) ---
    var bookingId = generateBookingId(bSheet);

    // --- Combine date + time into a Date object ---
    var apptDateTime = parseDateTime(apptDate, apptTime);

    // --- Save booking to the Bookings sheet ---
    bSheet.appendRow([
      new Date(),                                    // A: Timestamp
      bookingId,                                     // B: Booking ID
      "Confirmed",                                   // C: Status
      clientName,                                    // D: Client Name
      clientEmail,                                   // E: Client Email
      clientPhone,                                   // F: Client Phone
      service,                                       // G: Service
      apptDate,                                      // H: Appointment Date
      apptTime,                                      // I: Appointment Time
      apptDateTime,                                  // J: Combined DateTime
      notes,                                         // K: Notes
      "No",                                          // L: Confirmation Sent
      "No"                                           // M: Reminder Sent
    ]);

    // --- Get the row we just wrote so we can update Confirm flag ---
    var newRow = bSheet.getLastRow();

    // --- Send confirmation email to the client ---
    sendConfirmationEmail(clientEmail, clientName, bookingId, service, apptDate, apptTime);

    // --- Send internal notification to the business ---
    sendBusinessNotification(clientName, clientEmail, clientPhone,
                             bookingId, service, apptDate, apptTime, notes);

    // --- Mark confirmation as sent ---
    bSheet.getRange(newRow, CONFIG.COL.CONFIRM_SENT).setValue("Yes");

    // --- Update dashboard counts ---
    updateDashboard(ss);

    Logger.log("Booking saved: " + bookingId + " for " + clientName);

  } catch (err) {
    // Log the error so it appears in Apps Script > Executions log
    Logger.log("ERROR in onFormSubmit: " + err.message + "\n" + err.stack);
    // Re-throw so the error appears in the trigger failure email
    throw err;
  }
}

// ============================================================
// isSlotTaken  –  checks if a given slot is already booked
// ============================================================
// Returns true if a "Confirmed" booking already exists for the
// exact same service, date, and time combination.
// ============================================================
function isSlotTaken(sheet, date, time, service) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false; // No bookings yet

  // Read all booking data at once (faster than reading cell by cell)
  var data = sheet.getRange(2, 1, lastRow - 1, CONFIG.COL.REMINDER_SENT).getValues();

  for (var i = 0; i < data.length; i++) {
    var rowStatus  = data[i][CONFIG.COL.STATUS - 1];
    var rowService = data[i][CONFIG.COL.SERVICE - 1];
    var rowDate    = data[i][CONFIG.COL.APPT_DATE - 1];
    var rowTime    = data[i][CONFIG.COL.APPT_TIME - 1];

    // Only consider active (Confirmed) bookings as blocking
    if (rowStatus !== "Confirmed") continue;

    // Compare strings directly (date stored as text YYYY-MM-DD, time as HH:MM)
    if (String(rowDate).trim() === String(date).trim() &&
        String(rowTime).trim() === String(time).trim() &&
        String(rowService).trim() === String(service).trim()) {
      return true; // Double-booking detected
    }
  }
  return false;
}

// ============================================================
// generateBookingId  –  creates a unique booking reference
// ============================================================
// Format: BK-YYYYMMDD-NNNN  e.g. BK-20240315-0001
// The numeric part auto-increments based on total rows in the
// Bookings sheet so IDs are always unique.
// ============================================================
function generateBookingId(sheet) {
  var today      = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyyMMdd");
  var rowCount   = Math.max(sheet.getLastRow(), 1); // at least 1 (header)
  var sequence   = String(rowCount).padStart(4, "0");
  return "BK-" + today + "-" + sequence;
}

// ============================================================
// parseDateTime  –  converts date string + time string to Date
// ============================================================
// Date expected as: YYYY-MM-DD (e.g. 2024-03-15)
// Time expected as: HH:MM      (e.g. 09:30 or 14:00)
// ============================================================
function parseDateTime(dateStr, timeStr) {
  try {
    var parts = dateStr.split("-");
    var tParts = timeStr.replace(" AM","").replace(" PM","").split(":");
    var year  = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10) - 1; // JS months are 0-indexed
    var day   = parseInt(parts[2], 10);
    var hour  = parseInt(tParts[0], 10);
    var min   = parseInt(tParts[1], 10);

    // Handle 12-hour AM/PM format if present
    if (timeStr.indexOf("PM") !== -1 && hour !== 12) hour += 12;
    if (timeStr.indexOf("AM") !== -1 && hour === 12) hour = 0;

    return new Date(year, month, day, hour, min, 0);
  } catch (e) {
    // If parsing fails, return current time as fallback
    Logger.log("parseDateTime error: " + e.message);
    return new Date();
  }
}

// ============================================================
// updateDashboard  –  refreshes booking summary counts
// ============================================================
function updateDashboard(ss) {
  var dash = ss.getSheetByName(CONFIG.DASHBOARD_SHEET_NAME);
  if (!dash) return;

  var bSheet  = ss.getSheetByName(CONFIG.BOOKINGS_SHEET_NAME);
  var lastRow = bSheet.getLastRow();
  if (lastRow < 2) return;

  var data = bSheet.getRange(2, CONFIG.COL.STATUS, lastRow - 1, 1).getValues();

  var confirmed = 0, cancelled = 0, noshow = 0;
  data.forEach(function(row) {
    if (row[0] === "Confirmed")  confirmed++;
    if (row[0] === "Cancelled")  cancelled++;
    if (row[0] === "No-show")    noshow++;
  });

  // Write totals into well-known cells on the Dashboard sheet
  dash.getRange("B2").setValue(confirmed);
  dash.getRange("B3").setValue(cancelled);
  dash.getRange("B4").setValue(noshow);
  dash.getRange("B5").setValue(confirmed + cancelled + noshow);
  dash.getRange("B6").setValue(new Date()); // Last updated timestamp
}
