# Birthday Email Automation System

A premium automated email dispatch system built in Node.js for Techno India Group. It automatically parses student birthdays from an Excel sheet daily and sends beautiful responsive HTML greetings.

## Features
- **Responsive HTML Template:** Uses a tactile design that adapts to both light and dark mode device preferences.
- **Dynamic Logo Rendering:** Swaps between light and dark brand logos automatically using inline CID attachments.
- **Daily Cron Scheduler:** Powered by `node-cron` to run every morning at 8:00 AM IST.
- **Excel Parser:** Automatically reads birthdates directly from an `.xlsx` database file.

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root directory:
   ```env
   SENDER_EMAIL=your_email@example.com
   SENDER_PASSWORD=your_app_password
   ```

## Running the App
- **Start Daily Scheduler:** `npm start`
- **Trigger Today's Emails Immediately:** `npm run send`
- **Run in Test Mode (Checks parser):** `npm run test`
- **List All Students in Database:** `npm run list`
