// ============================================================
// BOOKING AUTOMATION SYSTEM - EmailTemplates.gs
// All email sending functions and HTML templates live here.
// Edit the templates below to change what clients and the
// business owner receive in their inboxes.
// ============================================================

// ============================================================
// sendConfirmationEmail  –  sent to client immediately after booking
// ============================================================
function sendConfirmationEmail(email, name, bookingId, service, date, time) {
  var subject = "Your Appointment is Confirmed – " + CONFIG.BUSINESS_NAME;
  var body    = buildConfirmationEmailBody(name, bookingId, service, date, time);

  GmailApp.sendEmail(email, subject, stripHtml(body), {
    htmlBody: body,
    name:     CONFIG.BUSINESS_NAME,
    replyTo:  CONFIG.BUSINESS_EMAIL
  });

  Logger.log("Confirmation email sent to: " + email);
}

// ============================================================
// sendReminderEmail  –  sent to client 24 hours before appointment
// ============================================================
function sendReminderEmail(email, name, bookingId, service, date, time) {
  var subject = "Reminder: Your Appointment Tomorrow – " + CONFIG.BUSINESS_NAME;
  var body    = buildReminderEmailBody(name, bookingId, service, date, time);

  GmailApp.sendEmail(email, subject, stripHtml(body), {
    htmlBody: body,
    name:     CONFIG.BUSINESS_NAME,
    replyTo:  CONFIG.BUSINESS_EMAIL
  });

  Logger.log("Reminder email sent to: " + email + " | Booking: " + bookingId);
}

// ============================================================
// sendSlotUnavailableEmail  –  sent when requested slot is taken
// ============================================================
function sendSlotUnavailableEmail(email, name, date, time, service) {
  var subject = "Booking Request – Date Unavailable | " + CONFIG.BUSINESS_NAME;
  var body    = buildUnavailableEmailBody(name, service, date, time);

  GmailApp.sendEmail(email, subject, stripHtml(body), {
    htmlBody: body,
    name:     CONFIG.BUSINESS_NAME,
    replyTo:  CONFIG.BUSINESS_EMAIL
  });

  Logger.log("Unavailability email sent to: " + email);
}

// ============================================================
// sendBusinessNotification  –  internal alert sent to business owner
// ============================================================
function sendBusinessNotification(clientName, clientEmail, clientPhone,
                                   bookingId, service, date, time, notes) {
  var subject = "New Booking: " + bookingId + " – " + clientName;

  var body = buildBusinessNotificationBody(
    clientName, clientEmail, clientPhone, bookingId, service, date, time, notes
  );

  GmailApp.sendEmail(CONFIG.BUSINESS_EMAIL, subject, stripHtml(body), {
    htmlBody: body,
    name:     "Booking System",
    replyTo:  clientEmail // Reply goes directly to the client
  });
}

// ============================================================
// ============================================================
//  HTML EMAIL TEMPLATES
//  Edit the text inside the template literals to customize
//  the look and content of every email. The placeholders
//  like {{NAME}}, {{DATE}}, etc. are replaced at send time.
// ============================================================
// ============================================================

// ---- Confirmation Email Template ----
function buildConfirmationEmailBody(name, bookingId, service, date, time) {
  return wrapInLayout(
    // ---- HEADER ----
    '<div style="background:#1a1a2e;padding:30px 40px;text-align:center;">' +
      '<h1 style="color:#ffffff;margin:0;font-size:26px;letter-spacing:1px;">' +
        CONFIG.BUSINESS_NAME +
      '</h1>' +
      '<p style="color:#a0a0c0;margin:8px 0 0;font-size:14px;">Appointment Confirmation</p>' +
    '</div>',

    // ---- BODY ----
    '<p style="font-size:16px;color:#333;">Hi <strong>' + escHtml(name) + '</strong>,</p>' +
    '<p style="color:#555;line-height:1.7;">' +
      'Great news! Your appointment has been confirmed. Here are your booking details:' +
    '</p>' +

    // Booking details card
    '<div style="background:#f8f9fa;border-left:4px solid #1a1a2e;border-radius:6px;' +
         'padding:20px 25px;margin:25px 0;">' +
      '<table style="width:100%;border-collapse:collapse;">' +
        detailRow("Booking ID",   bookingId)  +
        detailRow("Service",      service)    +
        detailRow("Date",         formatDateForDisplay(date)) +
        detailRow("Time",         time) +
      '</table>' +
    '</div>' +

    '<p style="color:#555;line-height:1.7;">' +
      'Please arrive <strong>5–10 minutes early</strong>. If you need to reschedule or ' +
      'cancel, contact us at least <strong>24 hours in advance</strong>.' +
    '</p>' +

    '<p style="color:#555;line-height:1.7;">We look forward to seeing you!</p>' +

    // CTA button
    '<div style="text-align:center;margin:30px 0;">' +
      '<a href="mailto:' + CONFIG.BUSINESS_EMAIL + '" ' +
         'style="background:#1a1a2e;color:#fff;padding:14px 32px;border-radius:25px;' +
                'text-decoration:none;font-weight:bold;font-size:15px;display:inline-block;">' +
        'Contact Us' +
      '</a>' +
    '</div>'
  );
}

// ---- Reminder Email Template ----
function buildReminderEmailBody(name, bookingId, service, date, time) {
  return wrapInLayout(
    // HEADER
    '<div style="background:#0f3460;padding:30px 40px;text-align:center;">' +
      '<h1 style="color:#ffffff;margin:0;font-size:26px;letter-spacing:1px;">' +
        CONFIG.BUSINESS_NAME +
      '</h1>' +
      '<p style="color:#a0c4ff;margin:8px 0 0;font-size:14px;">Appointment Reminder</p>' +
    '</div>',

    // BODY
    '<p style="font-size:16px;color:#333;">Hi <strong>' + escHtml(name) + '</strong>,</p>' +
    '<p style="color:#555;line-height:1.7;">' +
      'Just a friendly reminder that your appointment is <strong>tomorrow</strong>!' +
    '</p>' +

    '<div style="background:#f0f4ff;border-left:4px solid #0f3460;border-radius:6px;' +
         'padding:20px 25px;margin:25px 0;">' +
      '<table style="width:100%;border-collapse:collapse;">' +
        detailRow("Booking ID",   bookingId) +
        detailRow("Service",      service)   +
        detailRow("Date",         formatDateForDisplay(date)) +
        detailRow("Time",         time) +
      '</table>' +
    '</div>' +

    '<p style="color:#555;line-height:1.7;">' +
      'If you need to cancel or reschedule, please contact us as soon as possible:' +
    '</p>' +

    '<div style="text-align:center;margin:30px 0;">' +
      '<a href="mailto:' + CONFIG.BUSINESS_EMAIL + '" ' +
         'style="background:#0f3460;color:#fff;padding:14px 32px;border-radius:25px;' +
                'text-decoration:none;font-weight:bold;font-size:15px;display:inline-block;">' +
        'Contact Us to Reschedule' +
      '</a>' +
    '</div>' +

    '<p style="color:#555;line-height:1.7;">We look forward to seeing you tomorrow!</p>'
  );
}

// ---- Slot Unavailable Email Template ----
function buildUnavailableEmailBody(name, service, date, time) {
  return wrapInLayout(
    // HEADER
    '<div style="background:#c0392b;padding:30px 40px;text-align:center;">' +
      '<h1 style="color:#ffffff;margin:0;font-size:26px;letter-spacing:1px;">' +
        CONFIG.BUSINESS_NAME +
      '</h1>' +
      '<p style="color:#f5c6c3;margin:8px 0 0;font-size:14px;">Booking Request Update</p>' +
    '</div>',

    // BODY
    '<p style="font-size:16px;color:#333;">Hi <strong>' + escHtml(name) + '</strong>,</p>' +
    '<p style="color:#555;line-height:1.7;">' +
      'Thank you for your interest in booking with us! Unfortunately, the time slot ' +
      'you selected is no longer available:' +
    '</p>' +

    '<div style="background:#fff5f5;border-left:4px solid #c0392b;border-radius:6px;' +
         'padding:20px 25px;margin:25px 0;">' +
      '<table style="width:100%;border-collapse:collapse;">' +
        detailRow("Service",  service) +
        detailRow("Date",     formatDateForDisplay(date)) +
        detailRow("Time",     time)    +
      '</table>' +
    '</div>' +

    '<p style="color:#555;line-height:1.7;">' +
      'Please <a href="' + CONFIG.BUSINESS_WEBSITE + '" style="color:#c0392b;">' +
      'submit a new booking request</a> and choose a different date or time. ' +
      'We apologize for the inconvenience.' +
    '</p>' +

    '<div style="text-align:center;margin:30px 0;">' +
      '<a href="' + CONFIG.BUSINESS_WEBSITE + '" ' +
         'style="background:#c0392b;color:#fff;padding:14px 32px;border-radius:25px;' +
                'text-decoration:none;font-weight:bold;font-size:15px;display:inline-block;">' +
        'Book Again' +
      '</a>' +
    '</div>'
  );
}

// ---- Business Owner Notification Template ----
function buildBusinessNotificationBody(name, email, phone, bookingId, service, date, time, notes) {
  return wrapInLayout(
    // HEADER
    '<div style="background:#16213e;padding:30px 40px;text-align:center;">' +
      '<h1 style="color:#ffffff;margin:0;font-size:24px;">New Booking Received</h1>' +
      '<p style="color:#a0a0c0;margin:8px 0 0;font-size:14px;">' + CONFIG.BUSINESS_NAME + '</p>' +
    '</div>',

    // BODY
    '<p style="color:#555;line-height:1.7;">A new appointment has been booked:</p>' +

    '<div style="background:#f8f9fa;border-left:4px solid #16213e;border-radius:6px;' +
         'padding:20px 25px;margin:25px 0;">' +
      '<table style="width:100%;border-collapse:collapse;">' +
        detailRow("Booking ID",    bookingId) +
        detailRow("Client Name",   name)      +
        detailRow("Client Email",  email)     +
        detailRow("Client Phone",  phone)     +
        detailRow("Service",       service)   +
        detailRow("Date",          formatDateForDisplay(date)) +
        detailRow("Time",          time)      +
        (notes ? detailRow("Notes", notes) : '') +
      '</table>' +
    '</div>' +

    '<p style="color:#888;font-size:13px;font-style:italic;">' +
      'This is an automated notification from your booking system. ' +
      'To reply to the client, reply to this email directly.' +
    '</p>'
  );
}

// ============================================================
//  EMAIL LAYOUT HELPERS
//  Shared HTML wrapper and utility functions
// ============================================================

// Wraps any email content in a consistent, responsive layout
function wrapInLayout(header, body) {
  return (
    '<!DOCTYPE html>' +
    '<html><head>' +
    '<meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '</head>' +
    '<body style="margin:0;padding:0;background:#f0f0f0;font-family:Arial,sans-serif;">' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f0f0;padding:30px 10px;">' +
    '<tr><td align="center">' +
    '<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;' +
           'background:#ffffff;border-radius:12px;overflow:hidden;' +
           'box-shadow:0 4px 20px rgba(0,0,0,0.1);">' +

    // Header section
    '<tr><td>' + header + '</td></tr>' +

    // Body section
    '<tr><td style="padding:35px 40px;">' + body + '</td></tr>' +

    // Footer section
    '<tr><td style="background:#f8f9fa;padding:20px 40px;text-align:center;' +
              'border-top:1px solid #e9ecef;">' +
      '<p style="margin:0;color:#888;font-size:12px;line-height:1.6;">' +
        '<strong>' + CONFIG.BUSINESS_NAME + '</strong><br>' +
        CONFIG.BUSINESS_PHONE + ' | ' +
        '<a href="mailto:' + CONFIG.BUSINESS_EMAIL + '" style="color:#888;">' +
          CONFIG.BUSINESS_EMAIL +
        '</a>' +
      '</p>' +
      '<p style="margin:8px 0 0;color:#aaa;font-size:11px;">' +
        'This is an automated message from our booking system.' +
      '</p>' +
    '</td></tr>' +

    '</table>' +
    '</td></tr></table>' +
    '</body></html>'
  );
}

// Renders a two-column detail row inside a table
function detailRow(label, value) {
  return (
    '<tr style="border-bottom:1px solid #e9ecef;">' +
      '<td style="padding:10px 0;color:#888;font-size:13px;width:140px;font-weight:bold;">' +
        escHtml(label) + ':' +
      '</td>' +
      '<td style="padding:10px 0;color:#333;font-size:14px;font-weight:600;">' +
        escHtml(String(value || "–")) +
      '</td>' +
    '</tr>'
  );
}

// Formats YYYY-MM-DD as "Monday, March 15, 2024" for display
function formatDateForDisplay(dateStr) {
  try {
    var parts = String(dateStr).split("-");
    var d = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10)
    );
    return Utilities.formatDate(d, CONFIG.TIMEZONE, "EEEE, MMMM d, yyyy");
  } catch (e) {
    return dateStr;
  }
}

// Strips HTML tags to create a plain-text fallback for email clients
function stripHtml(html) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/tr>/gi, "\n")
    .replace(/<\/td>/gi, "\t")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Escapes special HTML characters to prevent injection in email bodies
function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
