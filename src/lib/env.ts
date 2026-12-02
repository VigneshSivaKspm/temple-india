import fs from "node:fs";
import path from "node:path";

let envLoaded = false;

export function loadLocalEnv(): void {
  if (envLoaded) return;
  envLoaded = true;

  for (const filename of [".env.local", ".env"]) {
    const fullPath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(fullPath)) continue;
    const raw = fs.readFileSync(fullPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

export function getEnv() {
  loadLocalEnv();
  return {
    port: Number(process.env.PORT || 5173),
    siteUrl: (process.env.SITE_URL || "https://www.templeindia.in").replace(/\/+$/, ""),
    adminPassword: process.env.ADMIN_PASSWORD || "templeindia-dev-admin",
    sessionSecret:
      process.env.SESSION_SECRET || "templeindia-local-preview-session-secret-2026",
    databasePath: process.env.DATABASE_PATH || "./data/templeindia.db",
    enquiryWebhookUrl: process.env.ENQUIRY_WEBHOOK_URL || "",
    enquiryNotificationEmail: process.env.ENQUIRY_NOTIFICATION_EMAIL || "",
  };
}
