require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const cron = require("node-cron");
const { getTodaysBirthdays, getAllStudents } = require("./excelParser");
const { sendBirthdayEmails } = require("./emailSender");

const CRON_SCHEDULE = "0 8 * * *"; // Every day at 8:00 AM

/**
 * Main job: check for today's birthdays and send emails.
 */
async function runBirthdayJob() {
  const now = new Date();
  console.log(`\n${"=".repeat(50)}`);
  console.log(`Birthday Job — ${now.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`);
  console.log(`Time: ${now.toLocaleTimeString("en-IN")}`);
  console.log("=".repeat(50));

  try {
    const birthdays = getTodaysBirthdays();
    console.log(`\n  Found ${birthdays.length} birthday(s) today:`);

    if (birthdays.length > 0) {
      birthdays.forEach((s, i) => {
        console.log(`    ${i + 1}. ${s.name} — ${s.email}`);
      });
      console.log("");
    }

    const result = await sendBirthdayEmails(birthdays);
    console.log(`\n  Summary: ${result.sent} sent, ${result.failed} failed.`);
  } catch (err) {
    console.error("  Job failed:", err.message);
  }

  console.log("=".repeat(50) + "\n");
}

// ===== CLI MODE =====
const args = process.argv.slice(2);

if (args.includes("--now") || args.includes("-n")) {
  // Run immediately (manual trigger)
  console.log("🚀 Running birthday job immediately...");
  runBirthdayJob().then(() => process.exit(0));
} else if (args.includes("--test") || args.includes("-t")) {
  // Test mode: show today's birthdays without sending
  console.log("🔍 Test mode — checking today's birthdays...\n");
  const birthdays = getTodaysBirthdays();
  if (birthdays.length === 0) {
    console.log("  No birthdays today.");
    const all = getAllStudents();
    console.log(`  Total students in database: ${all.length}`);
    // Show next 5 upcoming birthdays
    const today = new Date();
    const todayDOY = today.getMonth() * 31 + today.getDate();
    const sorted = all
      .map((s) => ({ ...s, doy: (s.dob.month - 1) * 31 + s.dob.day }))
      .sort((a, b) => {
        const aDist = a.doy >= todayDOY ? a.doy - todayDOY : a.doy + 365 - todayDOY;
        const bDist = b.doy >= todayDOY ? b.doy - todayDOY : b.doy + 365 - todayDOY;
        return aDist - bDist;
      });
    console.log("\n  Upcoming birthdays:");
    sorted.slice(0, 5).forEach((s, i) => {
      console.log(`    ${i + 1}. ${s.name} — ${s.dob.month}/${s.dob.day} — ${s.email}`);
    });
  } else {
    console.log(`  Found ${birthdays.length} birthday(s) today:`);
    birthdays.forEach((s, i) => {
      console.log(`    ${i + 1}. ${s.name} — ${s.email}`);
    });
  }
  process.exit(0);
} else if (args.includes("--list") || args.includes("-l")) {
  // List all students
  const all = getAllStudents();
  console.log(`Total students: ${all.length}\n`);
  all.forEach((s, i) => {
    console.log(`  ${String(i + 1).padStart(4)}. ${s.name.padEnd(30)} ${String(s.dob.month).padStart(2)}/${String(s.dob.day).padStart(2)}  ${s.email}`);
  });
  process.exit(0);
} else {
  // Default: Start the scheduler
  console.log("🎂 Birthday Email Scheduler — Techno India Group");
  console.log(`   Sender: ${process.env.SENDER_EMAIL}`);
  console.log(`   Schedule: Every day at 8:00 AM`);
  console.log(`   Press Ctrl+C to stop.\n`);

  // Run once on startup to check
  runBirthdayJob();

  // Schedule daily
  cron.schedule(CRON_SCHEDULE, () => {
    runBirthdayJob();
  }, {
    timezone: "Asia/Kolkata"
  });
}
