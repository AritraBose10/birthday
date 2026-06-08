const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");

const TEMPLATE_PATH = path.join(__dirname, "..", "email_template.html");

/**
 * Creates the nodemailer transporter using Gmail SMTP.
 */
function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SENDER_EMAIL,
      pass: process.env.SENDER_PASSWORD,
    },
  });
}

/**
 * Reads the HTML template and replaces placeholders with actual values.
 */
function buildEmailHTML(student) {
  let html = fs.readFileSync(TEMPLATE_PATH, "utf-8");

  // Split name into first and last
  const nameParts = student.name.split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  html = html.replace(/\{\{\s*firstName\s*\}\}/g, firstName);
  html = html.replace(/\{\{\s*lastName\s*\}\}/g, lastName);

  return html;
}

/**
 * Sends a birthday email to a single student.
 */
async function sendBirthdayEmail(transporter, student) {
  const html = buildEmailHTML(student);

  const mailOptions = {
    from: `"Techno India Group - HR" <${process.env.SENDER_EMAIL}>`,
    to: student.email,
    subject: `Happy Birthday, ${student.firstName}! 🎂 — From Techno India Group`,
    html: html,
    attachments: [
      {
        filename: 'logo.png',
        path: path.join(__dirname, '..', 'logo.png'),
        cid: 'logo_light'
      },
      {
        filename: 'logo_dark.png',
        path: path.join(__dirname, '..', 'logo_dark.png'),
        cid: 'logo_dark'
      }
    ]
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
}

/**
 * Sends birthday emails to all students in the list.
 * Returns { sent, failed } counts.
 */
async function sendBirthdayEmails(students) {
  if (students.length === 0) {
    console.log("  No birthdays today. No emails to send.");
    return { sent: 0, failed: 0 };
  }

  const transporter = createTransporter();

  // Verify SMTP connection
  try {
    await transporter.verify();
    console.log("  ✓ SMTP connection verified.");
  } catch (err) {
    console.error("  ✗ SMTP connection failed:", err.message);
    return { sent: 0, failed: students.length };
  }

  let sent = 0;
  let failed = 0;

  for (const student of students) {
    try {
      await sendBirthdayEmail(transporter, student);
      console.log(`  ✓ Sent to ${student.name} (${student.email})`);
      sent++;

      // Small delay between emails to avoid rate limiting
      if (students.length > 1) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    } catch (err) {
      console.error(
        `  ✗ Failed for ${student.name} (${student.email}): ${err.message}`
      );
      failed++;
    }
  }

  return { sent, failed };
}

module.exports = { sendBirthdayEmails, buildEmailHTML };
