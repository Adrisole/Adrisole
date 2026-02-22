// ============================================================
// BOOKING AUTOMATION SYSTEM - Setup.gs
// One-click setup: creates all required sheet tabs, headers,
// sample data, dropdown validations, and triggers.
//
// HOW TO USE:
//   In the Apps Script editor, select the function
//   "runFirstTimeSetup" from the dropdown and click Run.
//   You only need to do this ONCE.
// ============================================================

// ============================================================
// runFirstTimeSetup  –  master setup function
// ============================================================
// Call this once after pasting the scripts into your project.
// It will create all sheets, add headers, apply formatting,
// load sample services and slots, and install triggers.
// ============================================================
function runFirstTimeSetup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  Logger.log("=== Starting First-Time Setup ===");

  setupBookingsSheet(ss);
  Logger.log("✓ Bookings sheet ready");

  setupTimeSlotsSheet(ss);
  Logger.log("✓ Time Slots sheet ready");

  setupServicesSheet(ss);
  Logger.log("✓ Services sheet ready");

  setupDashboardSheet(ss);
  Logger.log("✓ Dashboard sheet ready");

  installTriggers();
  Logger.log("✓ Triggers installed");

  SpreadsheetApp.getUi().alert(
    "Setup Complete!\n\n" +
    "All sheets have been created and triggers have been installed.\n\n" +
    "Next step: Open the INSTALLATION guide and follow Step 3 to " +
    "link your Google Form to this spreadsheet."
  );

  Logger.log("=== Setup Finished Successfully ===");
}

// ============================================================
// setupBookingsSheet  –  creates / resets the Bookings tab
// ============================================================
function setupBookingsSheet(ss) {
  var sheet = getOrCreateSheet(ss, CONFIG.BOOKINGS_SHEET_NAME);

  // Column headers – must match CONFIG.COL positions exactly
  var headers = [
    "Timestamp",          // A
    "Booking ID",         // B
    "Status",             // C
    "Client Name",        // D
    "Client Email",       // E
    "Client Phone",       // F
    "Service",            // G
    "Appointment Date",   // H
    "Appointment Time",   // I
    "Appointment DateTime", // J (hidden helper column for reminders)
    "Notes",              // K
    "Confirmation Sent",  // L
    "Reminder Sent"       // M
  ];

  // Write headers in row 1
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Header styling
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange
    .setBackground("#1a1a2e")
    .setFontColor("#ffffff")
    .setFontWeight("bold")
    .setFontSize(11);

  // Freeze the header row so it stays visible when scrolling
  sheet.setFrozenRows(1);

  // Set column widths for readability
  sheet.setColumnWidth(1, 160); // Timestamp
  sheet.setColumnWidth(2, 160); // Booking ID
  sheet.setColumnWidth(3, 110); // Status
  sheet.setColumnWidth(4, 160); // Client Name
  sheet.setColumnWidth(5, 200); // Client Email
  sheet.setColumnWidth(6, 140); // Client Phone
  sheet.setColumnWidth(7, 180); // Service
  sheet.setColumnWidth(8, 140); // Appointment Date
  sheet.setColumnWidth(9, 130); // Appointment Time
  sheet.setColumnWidth(10, 160); // Appointment DateTime
  sheet.setColumnWidth(11, 200); // Notes
  sheet.setColumnWidth(12, 150); // Confirmation Sent
  sheet.setColumnWidth(13, 130); // Reminder Sent

  // Apply dropdown validation for Status column (C)
  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Confirmed", "Cancelled", "No-show"], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange("C2:C1000").setDataValidation(statusRule);

  // Apply dropdown validation for Confirmation Sent (L) and Reminder Sent (M)
  var yesNoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Yes", "No"], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange("L2:M1000").setDataValidation(yesNoRule);

  // Apply alternating row colors (banded range)
  try {
    // Remove existing banding if present
    var bandings = sheet.getBandings();
    bandings.forEach(function(b) { b.remove(); });
    sheet.getRange("A2:M1000").applyRowBanding(
      SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false
    );
  } catch (e) {
    Logger.log("Banding note: " + e.message);
  }
}

// ============================================================
// setupTimeSlotsSheet  –  creates the Time Slots reference tab
// ============================================================
// This sheet holds the list of available appointment slots.
// The Google Form will reference this list for its dropdowns.
// Add or remove rows here to change availability.
// ============================================================
function setupTimeSlotsSheet(ss) {
  var sheet = getOrCreateSheet(ss, CONFIG.SLOTS_SHEET_NAME);
  sheet.clearContents();

  var headers = ["Time Slot", "Label"];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Style headers
  sheet.getRange(1, 1, 1, 2)
    .setBackground("#16213e")
    .setFontColor("#ffffff")
    .setFontWeight("bold");

  // ---- SAMPLE TIME SLOTS ----
  // Edit these to match your working hours.
  // Format: 24-hour "HH:MM" in column A, display label in column B.
  // The label is what clients see on the form.
  var slots = [
    ["09:00", "9:00 AM"],
    ["09:30", "9:30 AM"],
    ["10:00", "10:00 AM"],
    ["10:30", "10:30 AM"],
    ["11:00", "11:00 AM"],
    ["11:30", "11:30 AM"],
    ["12:00", "12:00 PM"],
    ["12:30", "12:30 PM"],
    ["13:00", "1:00 PM"],
    ["13:30", "1:30 PM"],
    ["14:00", "2:00 PM"],
    ["14:30", "2:30 PM"],
    ["15:00", "3:00 PM"],
    ["15:30", "3:30 PM"],
    ["16:00", "4:00 PM"],
    ["16:30", "4:30 PM"],
    ["17:00", "5:00 PM"]
  ];

  sheet.getRange(2, 1, slots.length, 2).setValues(slots);

  sheet.setColumnWidth(1, 100);
  sheet.setColumnWidth(2, 120);
  sheet.setFrozenRows(1);
}

// ============================================================
// setupServicesSheet  –  creates the Services reference tab
// ============================================================
// Lists all services offered. Google Form uses these as options.
// Edit the rows below to add / remove services.
// ============================================================
function setupServicesSheet(ss) {
  var sheet = getOrCreateSheet(ss, CONFIG.SERVICES_SHEET_NAME);
  sheet.clearContents();

  var headers = ["Service Name", "Duration (mins)", "Price", "Description"];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  sheet.getRange(1, 1, 1, 4)
    .setBackground("#0f3460")
    .setFontColor("#ffffff")
    .setFontWeight("bold");

  // ---- SAMPLE SERVICES ----
  // Replace these with your actual services.
  // The "Service Name" column is what appears on the booking form.
  var services = [
    ["Haircut & Style",        "60",  "$45",  "Full haircut, wash, and style"],
    ["Hair Color - Full",      "120", "$120", "Full color application with toner"],
    ["Hair Color - Highlights","90",  "$95",  "Partial or full highlights"],
    ["Deep Conditioning",      "45",  "$35",  "Intensive moisture treatment"],
    ["Blowout",                "45",  "$40",  "Wash and blowout style"],
    ["Scalp Treatment",        "30",  "$30",  "Nourishing scalp massage & treatment"],
    ["Consultation",           "15",  "Free", "Initial consultation - no charge"]
  ];

  sheet.getRange(2, 1, services.length, 4).setValues(services);

  sheet.setColumnWidth(1, 200);
  sheet.setColumnWidth(2, 130);
  sheet.setColumnWidth(3, 90);
  sheet.setColumnWidth(4, 280);
  sheet.setFrozenRows(1);
}

// ============================================================
// setupDashboardSheet  –  creates the summary / KPI tab
// ============================================================
function setupDashboardSheet(ss) {
  var sheet = getOrCreateSheet(ss, CONFIG.DASHBOARD_SHEET_NAME);
  sheet.clearContents();

  // Title
  sheet.getRange("A1").setValue(CONFIG.BUSINESS_NAME + " – Booking Dashboard");
  sheet.getRange("A1").setFontSize(16).setFontWeight("bold").setFontColor("#1a1a2e");

  // Labels
  var labels = [
    ["Confirmed Bookings",  ""],
    ["Cancelled Bookings",  ""],
    ["No-shows",            ""],
    ["Total Bookings",      ""],
    ["Last Updated",        ""]
  ];
  sheet.getRange(2, 1, labels.length, 2).setValues(labels);

  sheet.getRange("A2:A6").setFontWeight("bold");
  sheet.setColumnWidth(1, 200);
  sheet.setColumnWidth(2, 200);

  // Instruction note
  sheet.getRange("A8").setValue(
    "Tip: Run updateDashboard() from the Apps Script editor to refresh counts manually."
  ).setFontColor("#888888").setFontStyle("italic");
}

// ============================================================
// installTriggers  –  sets up the time-based reminder trigger
// ============================================================
// Two triggers are needed:
//   1. onFormSubmit – installed via the Form (see INSTALLATION.md)
//   2. checkAndSendReminders – runs daily via time-based trigger
//
// This function installs trigger #2 only.
// Trigger #1 is installed through the Form editor UI.
// ============================================================
function installTriggers() {
  // Remove any existing daily reminder triggers to avoid duplicates
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function(t) {
    if (t.getHandlerFunction() === "checkAndSendReminders") {
      ScriptApp.deleteTrigger(t);
    }
  });

  // Install a new daily trigger that fires between 8:00 and 9:00 AM
  // in the spreadsheet owner's timezone
  ScriptApp.newTrigger("checkAndSendReminders")
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .create();

  Logger.log("Daily reminder trigger installed (runs ~8 AM daily).");
}

// ============================================================
// getOrCreateSheet  –  helper to safely get or create a tab
// ============================================================
function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

// ============================================================
// reinstallTriggers  –  call this if triggers stop working
// ============================================================
// Select this function and click Run in the editor to reset
// all automated triggers without re-running full setup.
// ============================================================
function reinstallTriggers() {
  installTriggers();
  SpreadsheetApp.getUi().alert("Triggers reinstalled successfully.");
}

// ============================================================
// manualDashboardRefresh  –  refreshes dashboard counts on demand
// ============================================================
function manualDashboardRefresh() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  updateDashboard(ss);
  SpreadsheetApp.getUi().alert("Dashboard updated successfully.");
}
