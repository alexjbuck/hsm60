import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLead, parseOverrides, normalizePhone, formatPhone, formatMonth, effective } from "../src/lib/lead.js";

const fd = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

test("accepts a normal lead and normalizes email and phone", () => {
  const { lead } = parseLead(fd({ name: " Jane ", email: "Jane@Ex.com", phone: "(904) 555-1212", background: "Civilian pilot", available: "2027-03" }));
  assert.deepEqual(lead, { name: "Jane", email: "jane@ex.com", phone: "9045551212", background: "Civilian pilot", available: "2027-03", message: "" });
});
test("rejects missing name, bad email, bad phone, unknown background, bad month", () => {
  assert.ok(parseLead(fd({ email: "a@b.co" })).error);
  assert.ok(parseLead(fd({ name: "x", email: "nope" })).error);
  assert.ok(parseLead(fd({ name: "x", email: "a@b.co", phone: "call me" })).error);
  assert.ok(parseLead(fd({ name: "x", email: "a@b.co", phone: "555-1212" })).error);
  assert.ok(parseLead(fd({ name: "x", email: "a@b.co", background: "<script>" })).error);
  assert.ok(parseLead(fd({ name: "x", email: "a@b.co", available: "next spring" })).error);
  assert.ok(parseLead(fd({ name: "x", email: "a@b.co", available: "2027-13" })).error);
});
test("honeypot flags spam", () => {
  assert.ok(parseLead(fd({ name: "x", email: "a@b.co", website: "http://spam" })).spam);
});
test("truncates oversized input", () => {
  assert.equal(parseLead(fd({ name: "x", email: "a@b.co", message: "m".repeat(5000) })).lead.message.length, 2000);
});
test("phone normalizing and formatting", () => {
  assert.equal(normalizePhone(""), "");
  assert.equal(normalizePhone("904.555.1212"), "9045551212");
  assert.equal(normalizePhone("+1 (904) 555-1212"), "9045551212");
  assert.equal(normalizePhone("1 904 555 1212"), "9045551212");
  assert.equal(normalizePhone("+44 20 7946 0958"), "+442079460958");
  assert.equal(normalizePhone("12345"), null);
  assert.equal(normalizePhone("904-555-1212 ext 3"), null);
  assert.equal(formatPhone("9045551212"), "(904) 555-1212");
  assert.equal(formatPhone("904-555-1212"), "(904) 555-1212"); // rows stored before normalizing
  assert.equal(formatPhone("+442079460958"), "+442079460958");
  assert.equal(formatPhone(""), "");
});
test("month formatting", () => {
  assert.equal(formatMonth("2027-03"), "Mar 2027");
  assert.equal(formatMonth(""), "");
});
test("admin overrides are validated and leave the submitted values alone", () => {
  assert.deepEqual(parseOverrides({ phone: "904 555 1212", background: "Other" }).overrides, { phone: "9045551212", background: "Other" });
  assert.deepEqual(parseOverrides(undefined).overrides, {});
  assert.ok(parseOverrides({ status: "new" }).error); // not an overridable field
  assert.ok(parseOverrides({ email: "nope" }).error);
  assert.ok(parseOverrides({ name: "" }).error);
  assert.ok(parseOverrides([]).error);
  const lead = { name: "Jane", background: "Other", overrides: { background: "Civilian pilot" } };
  assert.equal(effective(lead).background, "Civilian pilot");
  assert.equal(lead.background, "Other");
});
