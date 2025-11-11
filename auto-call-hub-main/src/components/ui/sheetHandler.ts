/**
 * 📄 sheetHandler.ts
 * Utility to fetch numbers from an online Google Sheet link
 * and clean them for calling, SMS, or WhatsApp actions.
 *
 * ✅ Automatically adds +91 if missing
 * ✅ Ignores "Applied" or empty rows
 * ✅ Works with any Google Sheet that has public "Anyone with the link" access
 */

import * as XLSX from "xlsx";

/**
 * Fetches all valid phone numbers from a public Google Sheet.
 * @param sheetUrl - Publicly accessible Google Sheet URL
 * @returns Promise<string[]> - Array of phone numbers with +91 prefix
 */
export async function fetchNumbersFromSheet(sheetUrl: string): Promise<string[]> {
  try {
    if (!sheetUrl.includes("docs.google.com/spreadsheets")) {
      throw new Error("❌ Invalid Google Sheet link");
    }

    // Convert Google Sheet share URL to a CSV export link
    const csvUrl = sheetUrl.replace("/edit#gid=", "/export?format=csv&gid=");

    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error(`⚠️ Failed to fetch sheet: ${response.statusText}`);
    }

    // Parse CSV data as text
    const csvText = await response.text();

    // Convert CSV → JSON using XLSX
    const workbook = XLSX.read(csvText, { type: "string" });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);

    const numbers: string[] = [];

    // Loop through rows and extract phone numbers
    for (const row of jsonData as any[]) {
      if (!row.Number || row.Applied) continue; // Ignore if no Number or Applied = true

      let num = row.Number.toString().trim();

      // Remove all non-numeric characters except "+"
      num = num.replace(/[^\d+]/g, "");

      // Add +91 if missing
      if (!num.startsWith("+91")) {
        if (num.startsWith("91")) num = "+" + num;
        else num = "+91" + num;
      }

      numbers.push(num);
    }

    console.log(`✅ Extracted ${numbers.length} valid numbers`);
    return numbers;
  } catch (error) {
    console.error("❌ Error in fetchNumbersFromSheet:", error);
    return [];
  }
}

/**
 * Example function to demonstrate how to process numbers
 * for different communication modes (call, sms, whatsapp)
 */
export async function processSheetLink(
  sheetUrl: string,
  mode: "call" | "sms" | "whatsapp"
) {
  const numbers = await fetchNumbersFromSheet(sheetUrl);
  if (!numbers.length) {
    console.warn("⚠️ No valid numbers found in the sheet.");
    return;
  }

  console.log(`🔹 Mode selected: ${mode}`);
  for (const num of numbers) {
    console.log(`Processing ${mode.toUpperCase()} → ${num}`);

    // Replace with your ADB or API trigger functions
    if (mode === "call") await triggerCall(num);
    if (mode === "sms") await triggerSMS(num);
    if (mode === "whatsapp") await triggerWhatsApp(num);

    // Small delay to avoid flooding device actions
    await new Promise((res) => setTimeout(res, 2000));
  }

  console.log("✅ All actions completed.");
}

/**
 * Example dummy triggers – Replace with your real logic
 */
async function triggerCall(number: string) {
  console.log("📞 Calling:", number);
}
async function triggerSMS(number: string) {
  console.log("💬 Sending SMS to:", number);
}
async function triggerWhatsApp(number: string) {
  console.log("🟢 Sending WhatsApp message to:", number);
}
