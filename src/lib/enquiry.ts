import type { EnquiryType } from "./types.ts";

export interface EnquiryPayload {
  enquiryType: EnquiryType;
  name: string;
  phone: string;
  email: string | null;
  targetLabel: string | null;
  destinationSlug: string | null;
  details: Record<string, string | number | boolean | undefined>;
  message: string;
}

const ENDPOINT = import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined;

export function makeReferenceCode(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TI-${ymd}-${rand}`;
}

export function buildEnquiryText(p: EnquiryPayload, referenceCode: string): string {
  const lines = [
    `Temple India enquiry (${referenceCode})`,
    `Type: ${p.enquiryType}`,
    p.targetLabel ? `Regarding: ${p.targetLabel}` : null,
    p.destinationSlug ? `Destination: ${p.destinationSlug}` : null,
    `Name: ${p.name}`,
    `Phone: ${p.phone}`,
    p.email ? `Email: ${p.email}` : null,
    ...Object.entries(p.details)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => `${k}: ${v}`),
    "",
    p.message,
  ];
  return lines.filter((l) => l !== null).join("\n");
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export interface SubmitResult {
  referenceCode: string;
  /** True when a configured endpoint accepted the enquiry. */
  delivered: boolean;
  text: string;
}

/**
 * Static-site enquiry handling: there is no backend. If VITE_ENQUIRY_ENDPOINT is
 * set, the enquiry is POSTed there as JSON; otherwise the caller offers a
 * pre-filled WhatsApp message to the Temple India number.
 */
export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmitResult> {
  const referenceCode = makeReferenceCode();
  const text = buildEnquiryText(payload, referenceCode);

  if (!ENDPOINT) {
    return { referenceCode, delivered: false, text };
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...payload, referenceCode, summary: text }),
  });
  if (!res.ok) {
    throw new Error(`Enquiry endpoint responded with ${res.status}`);
  }
  return { referenceCode, delivered: true, text };
}
