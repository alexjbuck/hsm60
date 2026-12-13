export const BACKGROUNDS = ["Civilian pilot", "Active duty (any service)", "Separated / IRR", "Other reserve", "Other"];
export const STATUSES = ["new", "contacted", "in-process", "not-a-fit"];
export const STATUS_LABELS = { new: "New", contacted: "Contacted", "in-process": "In process", "not-a-fit": "Not a fit" };
/** Submitted fields an admin may override. The submitted value is never changed. */
export const EDITABLE = ["name", "email", "phone", "background", "available"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX = { name: 120, email: 200, phone: 40, background: 60, available: 7, message: 2000 };

/** US numbers become 10 digits, international ones "+digits". Returns "" for empty and null for invalid. */
export function normalizePhone(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  if (/[^\d\s()+.-]/.test(s)) return null;
  const d = s.replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") return d.slice(1);
  if (s.startsWith("+")) return d.length >= 8 && d.length <= 15 ? "+" + d : null;
  return d.length === 10 ? d : null;
}

/** "9045551212" -> "(904) 555-1212". Anything else is returned as stored. */
export function formatPhone(phone) {
  const p = normalizePhone(phone);
  return p && p[0] !== "+" ? `(${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6)}` : String(phone ?? "");
}

/** "2027-03" -> "Mar 2027". */
export function formatMonth(m) {
  if (!MONTH.test(m ?? "")) return String(m ?? "");
  return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1, 1)).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** Clean and validate one field. Returns { value } or { error }. Shared by the public form and admin overrides. */
export function cleanField(key, raw) {
  let value = String(raw ?? "").trim().slice(0, MAX[key]);
  if (key === "name" && !value) return { error: "Name is required." };
  if (key === "email") {
    value = value.toLowerCase();
    if (!EMAIL.test(value)) return { error: "A valid email is required." };
  }
  if (key === "phone") {
    value = normalizePhone(value);
    if (value === null) return { error: "Enter a 10-digit phone number, or start with + for an international one." };
  }
  if (key === "background" && value && !BACKGROUNDS.includes(value)) return { error: "Pick a background from the list." };
  if (key === "available" && value && !MONTH.test(value)) return { error: "Use a month like 2027-03." };
  return { value };
}

/** Validate a public form submission. Returns { lead }, { error } or { spam }. */
export function parseLead(form) {
  if (String(form.get("website") ?? "").trim()) return { spam: true }; // honeypot: humans never see this field
  const lead = {};
  for (const key of [...EDITABLE, "message"]) {
    const r = cleanField(key, form.get(key));
    if (r.error) return r;
    lead[key] = r.value;
  }
  return { lead };
}

/** Validate admin overrides: a plain object of EDITABLE keys. Returns { overrides } or { error }. */
export function parseOverrides(input) {
  if (input == null) return { overrides: {} };
  if (typeof input !== "object" || Array.isArray(input)) return { error: "Bad overrides." };
  const overrides = {};
  for (const key of Object.keys(input)) {
    if (!EDITABLE.includes(key)) return { error: "Bad overrides." };
    const r = cleanField(key, input[key]);
    if (r.error) return r;
    overrides[key] = r.value;
  }
  return { overrides };
}

/** A lead as it should be shown: submitted values with admin overrides applied. */
export const effective = (lead) => ({ ...lead, ...lead.overrides });
