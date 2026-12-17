import assert from "node:assert/strict";
import test from "node:test";
import type { InquiryRecord } from "../lib/store.ts";
import { countdownLabel, daysBetween, filterInquiries, groupByMonth, initials, splitBookings, statusCounts, timeAgo } from "../components/admin-inquiries/inquiry-utils.ts";

const record = (overrides: Partial<InquiryRecord> = {}): InquiryRecord => ({
  id: "00000000-0000-4000-8000-000000000001", createdAt: "2026-10-20T01:00:00.000Z", updatedAt: "2026-10-20T01:00:00.000Z",
  status: "new", notes: "", name: "Ana Santos", phone: "+639171234567", email: "ana@example.com",
  eventType: "Wedding", date: "2026-12-10", altDate: "", guests: 120, budget: "", contactVia: "", packageId: "classic", message: "",
  ...overrides,
});

test("filters by status and searches contact fields case-insensitively", () => {
  const records = [record(), record({ id: "00000000-0000-4000-8000-000000000002", name: "Ben Cruz", email: "BEN@example.com", status: "booked" })];
  assert.deepEqual(filterInquiries(records, "booked", "ben").map((item) => item.name), ["Ben Cruz"]);
  assert.equal(filterInquiries(records, "new", "ben").length, 0);
  assert.equal(filterInquiries(records, "all", "0917").length, 0);
  assert.equal(filterInquiries(records, "all", "+63917").length, 2);
});

test("counts every inquiry by status", () => {
  const counts = statusCounts([record(), record({ status: "booked" }), record({ status: "booked" })]);
  assert.deepEqual(counts, { all: 3, new: 1, contacted: 0, booked: 2, closed: 0 });
});

test("splits bookings around Manila today and sorts each group", () => {
  const records = [record({ date: "2026-10-25", status: "booked" }), record({ date: "2026-11-02", status: "booked" }), record({ date: "2026-09-01", status: "booked" }), record({ date: "2026-12-01", status: "new" })];
  const result = splitBookings(records, "2026-10-25");
  assert.deepEqual(result.upcoming.map((item) => item.date), ["2026-10-25", "2026-11-02"]);
  assert.deepEqual(result.past.map((item) => item.date), ["2026-09-01"]);
});

test("counts days between dates and labels the countdown", () => {
  assert.equal(daysBetween("2026-12-30", "2027-01-02"), 3);
  assert.equal(daysBetween("2026-12-17", "2026-12-10"), -7);
  assert.deepEqual([0, 1, -1, 12, -4].map(countdownLabel), ["Today", "Tomorrow", "Yesterday", "In 12 days", "4 days ago"]);
});

test("describes how long ago an inquiry arrived", () => {
  const now = new Date("2026-12-17T10:00:00Z");
  assert.equal(timeAgo("2026-12-17T09:59:40Z", now), "Just now");
  assert.equal(timeAgo("2026-12-17T09:15:00Z", now), "45m ago");
  assert.equal(timeAgo("2026-12-17T02:00:00Z", now), "8h ago");
  assert.equal(timeAgo("2026-12-14T10:00:00Z", now), "3d ago");
});

test("builds initials and groups bookings by month in order", () => {
  assert.equal(initials("Maria Clara de los Santos"), "MS");
  assert.equal(initials("  ana "), "A");
  const groups = groupByMonth([{ date: "2027-01-09" }, { date: "2027-01-30" }, { date: "2027-02-14" }]);
  assert.deepEqual(groups.map((g) => [g.label, g.items.length]), [["January 2027", 2], ["February 2027", 1]]);
});

test("demo inquiries stay fresh relative to today", async () => {
  const { demoInquiries } = await import("../lib/demo-inquiries.ts");
  const now = new Date("2027-03-01T02:00:00Z"); // 10:00 in Manila
  const all = demoInquiries(now);
  assert.equal(new Set(all.map((i) => i.id)).size, all.length);
  const { z } = await import("zod");
  assert.ok(all.every((i) => z.string().uuid().safeParse(i.id).success), "ids must pass the UUID check in the admin actions");
  assert.ok(all.every((i) => /^\d{4}-\d{2}-\d{2}$/.test(i.date) && i.createdAt <= now.toISOString()));
  const booked = all.filter((i) => i.status === "booked");
  assert.ok(booked.some((i) => i.date >= "2027-03-01") && booked.some((i) => i.date < "2027-03-01"), "upcoming and past bookings");
  assert.ok(all.some((i) => i.status === "new"));
});
