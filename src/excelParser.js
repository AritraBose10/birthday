const xlsx = require("xlsx");
const path = require("path");

const EXCEL_PATH = path.join(__dirname, "..", "SOF 2025 - Students Birthdays .xlsx");

/**
 * Reads the Excel file and returns all student records.
 * Each record: { name, email, gender, dob: { month, day } }
 */
function getAllStudents() {
  const workbook = xlsx.readFile(EXCEL_PATH);
  const sheetName = workbook.SheetNames[0];
  const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
    defval: "",
  });

  const seen = new Set();
  const students = [];

  for (const row of rows) {
    // Handle column names with trailing spaces
    const getCol = (key) => {
      if (row[key] !== undefined) return row[key];
      // Try with trailing space
      if (row[key + " "] !== undefined) return row[key + " "];
      // Try trimmed match
      for (const k of Object.keys(row)) {
        if (k.trim() === key) return row[k];
      }
      return "";
    };

    const name = (getCol("Student Name") || "").toString().trim();
    const email = (getCol("Email Address") || "").toString().trim().toLowerCase();
    const gender = (getCol("Gender") || "").toString().trim();
    const dobRaw = getCol("Date of Birth");

    if (!name || !email || !dobRaw) continue;

    // Deduplicate by email
    if (seen.has(email)) continue;
    seen.add(email);

    const parsed = parseDOB(dobRaw);
    if (!parsed) continue;

    students.push({
      name,
      firstName: name.split(" ")[0],
      email,
      gender,
      dob: parsed,
    });
  }

  return students;
}

/**
 * Parse DOB from Excel.
 * Excel may give us a JS Date (serial number) or a string like "4/8/07".
 * Returns { month, day } (1-indexed month).
 */
function parseDOB(value) {
  // If xlsx parsed it as a Date object
  if (value instanceof Date) {
    return { month: value.getMonth() + 1, day: value.getDate() };
  }

  // If it's a number (Excel serial date)
  if (typeof value === "number") {
    // Convert Excel serial to JS Date: Excel epoch is Jan 1 1900
    // But Excel has a bug treating 1900 as a leap year, so subtract 2
    const jsDate = new Date((value - 25569) * 86400 * 1000);
    if (!isNaN(jsDate.getTime())) {
      return { month: jsDate.getUTCMonth() + 1, day: jsDate.getUTCDate() };
    }
  }

  // If it's a string like "4/8/07" or "12/25/06"
  if (typeof value === "string") {
    const parts = value.split("/");
    if (parts.length >= 2) {
      const month = parseInt(parts[0], 10);
      const day = parseInt(parts[1], 10);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return { month, day };
      }
    }
  }

  return null;
}

/**
 * Returns students whose birthday matches today (month & day).
 */
function getTodaysBirthdays() {
  const today = new Date();
  const todayMonth = today.getMonth() + 1;
  const todayDay = today.getDate();

  const all = getAllStudents();
  return all.filter(
    (s) => s.dob.month === todayMonth && s.dob.day === todayDay
  );
}

module.exports = { getAllStudents, getTodaysBirthdays, parseDOB };
